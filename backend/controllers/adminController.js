import mongoose from 'mongoose'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import User from '../models/User.js'
import PriceSetting from '../models/PriceSetting.js'
import { getPagePricesMap, DEFAULT_PAGE_PRICES, seedDefaultPrices } from '../services/pricingService.js'

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id)

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
/**
 * @desc    Get real-time dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      lowStockProducts,
      recentOrders,
      lowStockList,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: 'PENDING' }),
      Order.countDocuments({ status: 'PROCESSING' }),
      Order.countDocuments({ status: 'SHIPPED' }),
      Order.countDocuments({ status: 'DELIVERED' }),
      Product.countDocuments({ stock: { $lte: 10 }, isActive: true }),
      Order.find({}).sort({ createdAt: -1 }).limit(5),
      Product.find({ stock: { $lte: 10 }, isActive: true }).select('name type stock price category').limit(10),
    ])

    // Calculate total sales from non-cancelled orders
    const salesAggregate = await Order.aggregate([
      { $match: { status: { $ne: 'CANCELLED' } } },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
    ])

    const totalSales = salesAggregate.length > 0 ? salesAggregate[0].totalSales : 0

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        totalSales,
        lowStockProducts,
        recentOrders,
        lowStockList,
      },
    })
  } catch (error) {
    console.error('Error in getDashboardStats:', error)
    res.status(500).json({ success: false, message: 'Server error while calculating statistics' })
  }
}

// ─── Product Management ───────────────────────────────────────────────────────
/**
 * @desc    Get all products for admin (including inactive)
 * @route   GET /api/admin/products
 * @access  Private/Admin
 */
export const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 })
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    })
  } catch (error) {
    console.error('Error in getAdminProducts:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching products' })
  }
}

/**
 * @desc    Create a new product
 * @route   POST /api/admin/products
 * @access  Private/Admin
 */
export const createAdminProduct = async (req, res) => {
  try {
    const { name, type, description, pages, price, image, stock, category, isActive } = req.body

    if (!name || !type || price === undefined || price === null || price === '') {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, type, and price for the product',
      })
    }

    const numericPrice = Number(price)
    if (isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid non-negative number',
      })
    }

    const product = await Product.create({
      name: name.trim(),
      type: type.trim().toLowerCase(),
      description: description || '',
      pages: pages !== undefined ? Number(pages) : 80,
      price: numericPrice,
      image: image || '',
      stock: stock !== undefined ? Math.max(0, Number(stock)) : 0,
      category: category || 'Notebooks',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    })

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    })
  } catch (error) {
    console.error('Error in createAdminProduct:', error)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message)
      return res.status(400).json({ success: false, message: messages.join(', ') })
    }
    res.status(500).json({ success: false, message: 'Server error while creating product' })
  }
}

/**
 * @desc    Update product details
 * @route   PUT /api/admin/products/:id
 * @access  Private/Admin
 */
export const updateAdminProduct = async (req, res) => {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    const { name, type, description, pages, price, image, stock, category, isActive } = req.body

    if (name !== undefined) product.name = name.trim()
    if (type !== undefined) product.type = type.trim().toLowerCase()
    if (description !== undefined) product.description = description
    if (pages !== undefined) product.pages = Number(pages)
    if (price !== undefined) {
      const p = Number(price)
      if (isNaN(p) || p < 0) {
        return res.status(400).json({ success: false, message: 'Price must be a valid non-negative number' })
      }
      product.price = p
    }
    if (image !== undefined) product.image = image
    if (stock !== undefined) {
      const s = Number(stock)
      if (isNaN(s) || s < 0) {
        return res.status(400).json({ success: false, message: 'Stock must be a valid non-negative number' })
      }
      product.stock = s
    }
    if (category !== undefined) product.category = category
    if (isActive !== undefined) product.isActive = Boolean(isActive)

    const updatedProduct = await product.save()

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    })
  } catch (error) {
    console.error('Error in updateAdminProduct:', error)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message)
      return res.status(400).json({ success: false, message: messages.join(', ') })
    }
    res.status(500).json({ success: false, message: 'Server error while updating product' })
  }
}

/**
 * @desc    Deactivate or Delete a product
 * @route   DELETE /api/admin/products/:id
 * @access  Private/Admin
 */
export const deleteAdminProduct = async (req, res) => {
  try {
    const { id } = req.params
    const permanent = req.query.permanent === 'true'

    if (!isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    if (permanent) {
      await Product.findByIdAndDelete(id)
      return res.status(200).json({
        success: true,
        message: 'Product permanently deleted',
      })
    }

    // Soft delete / deactivate
    product.isActive = false
    await product.save()

    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
      data: product,
    })
  } catch (error) {
    console.error('Error in deleteAdminProduct:', error)
    res.status(500).json({ success: false, message: 'Server error while deleting product' })
  }
}
// ─── Stock Management ─────────────────────────────────────────────────────────
/**
 * @desc    Get complete stock overview and metrics for admin
 * @route   GET /api/admin/stock
 * @access  Private/Admin
 */
export const getAdminStock = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ name: 1 })

    let totalStock = 0
    let inStockCount = 0
    let lowStockCount = 0
    let outOfStockCount = 0

    const data = products.map((p) => {
      const stock = Number(p.stock) || 0
      totalStock += stock

      let status = 'IN_STOCK'
      if (stock === 0) {
        status = 'OUT_OF_STOCK'
        outOfStockCount++
      } else if (stock <= 10) {
        status = 'LOW_STOCK'
        lowStockCount++
      } else {
        inStockCount++
      }

      return {
        _id: p._id,
        name: p.name,
        type: p.type,
        pages: p.pages,
        price: p.price,
        stock: stock,
        status: status,
        isActive: p.isActive,
        image: p.image,
        category: p.category,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }
    })

    res.status(200).json({
      success: true,
      count: products.length,
      totalStock,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      data,
    })
  } catch (error) {
    console.error('Error in getAdminStock:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching stock' })
  }
}

/**
 * @desc    Update product stock quantity
 * @route   PUT /api/admin/stock/:productId or PUT /api/admin/products/:id/stock
 * @access  Private/Admin
 */
export const updateProductStock = async (req, res) => {
  try {
    const id = req.params.productId || req.params.id
    const { stock } = req.body

    if (!isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    if (stock === undefined || stock === null || isNaN(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid non-negative stock quantity is required',
      })
    }

    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    product.stock = Math.floor(Number(stock))
    const updated = await product.save()

    res.status(200).json({
      success: true,
      message: `Product stock for "${product.name}" updated to ${updated.stock} units`,
      data: updated,
    })
  } catch (error) {
    console.error('Error in updateProductStock:', error)
    res.status(500).json({ success: false, message: 'Server error while updating stock' })
  }
}

/**
 * @desc    Adjust product stock (+delta / -delta)
 * @route   POST /api/admin/stock/:productId/adjust
 * @access  Private/Admin
 */
export const adjustProductStock = async (req, res) => {
  try {
    const productId = req.params.productId || req.params.id
    const { adjustment } = req.body

    if (!isValidObjectId(productId)) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    const delta = Number(adjustment)
    if (isNaN(delta) || delta === 0) {
      return res.status(400).json({ success: false, message: 'Valid non-zero adjustment number is required' })
    }

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    const currentStock = Number(product.stock) || 0
    const newStock = currentStock + delta
    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot reduce stock below 0. Current stock is ${currentStock}, attempted reduction is ${Math.abs(delta)}.`,
      })
    }

    product.stock = newStock
    const updated = await product.save()

    res.status(200).json({
      success: true,
      message: `Stock for "${product.name}" adjusted by ${delta > 0 ? '+' : ''}${delta}. New stock: ${updated.stock}`,
      data: updated,
    })
  } catch (error) {
    console.error('Error in adjustProductStock:', error)
    res.status(500).json({ success: false, message: 'Server error while adjusting stock' })
  }
}

// ─── Order Management ─────────────────────────────────────────────────────────
/**
 * @desc    Get all orders for admin with search, filter, and sorting
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
export const getAdminOrders = async (req, res) => {
  try {
    const { status, paymentMethod, paymentStatus, sort = 'newest', search } = req.query
    const query = {}

    if (status && status !== 'ALL') {
      query.status = status.toUpperCase()
    }

    if (paymentMethod && paymentMethod !== 'ALL') {
      query.paymentMethod = paymentMethod.toUpperCase()
    }

    if (paymentStatus && paymentStatus !== 'ALL') {
      query.paymentStatus = paymentStatus.toUpperCase()
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i')
      query.$or = [
        { orderNumber: searchRegex },
        { 'customer.name': searchRegex },
        { 'customer.email': searchRegex },
        { 'customer.phone': searchRegex },
        { 'shippingAddress.city': searchRegex },
      ]
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }

    const orders = await Order.find(query).sort(sortOption)
    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    })
  } catch (error) {
    console.error('Error in getAdminOrders:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching orders' })
  }
}

/**
 * @desc    Get single order details for admin
 * @route   GET /api/admin/orders/:id
 * @access  Private/Admin
 */
export const getAdminOrderById = async (req, res) => {
  try {
    const { id } = req.params
    let order = null

    if (isValidObjectId(id)) {
      order = await Order.findById(id)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: id })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    res.status(200).json({ success: true, data: order })
  } catch (error) {
    console.error('Error in getAdminOrderById:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching order' })
  }
}

/**
 * @desc    Update order status with safe transition validation
 * @route   PUT /api/admin/orders/:id/status
 * @access  Private/Admin
 */
export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body
    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid order status. Must be one of: ${validStatuses.join(', ')}`,
      })
    }

    let order = null
    if (isValidObjectId(id)) {
      order = await Order.findById(id)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: id })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    const previousStatus = order.status
    const nextStatus = status.toUpperCase()

    // Transition guards
    if (previousStatus === 'DELIVERED' && nextStatus !== 'DELIVERED') {
      return res.status(400).json({
        success: false,
        message: 'Delivered orders cannot be moved backwards to another status.',
      })
    }

    if (previousStatus === 'CANCELLED' && nextStatus !== 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'Cancelled orders cannot be reopened or transitioned to another status.',
      })
    }

    order.status = nextStatus

    // If order was transitioned to DELIVERED and was COD/PENDING, mark paid
    if (nextStatus === 'DELIVERED' && order.paymentStatus === 'PENDING') {
      order.paymentStatus = 'PAID'
    }

    // If cancelling an active order (PENDING/CONFIRMED/PROCESSING/SHIPPED), restore product stock exactly once
    if (nextStatus === 'CANCELLED' && previousStatus !== 'CANCELLED') {
      for (const item of order.items) {
        if (item.productId) {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity },
          })
        }
      }
      order.paymentStatus = 'FAILED'
    }

    const updatedOrder = await order.save()

    res.status(200).json({
      success: true,
      message: `Order status updated to ${nextStatus}`,
      data: updatedOrder,
    })
  } catch (error) {
    console.error('Error in updateAdminOrderStatus:', error)
    res.status(500).json({ success: false, message: 'Server error while updating order status' })
  }
}

// ─── Pricing Management ───────────────────────────────────────────────────────
/**
 * @desc    Get all page pricing settings (Admin view: active & inactive)
 * @route   GET /api/admin/pricing
 * @access  Private/Admin
 */
export const getPricing = async (req, res) => {
  try {
    let settings = await PriceSetting.find({}).sort({ pageCount: 1 })

    // Auto-seed or synchronize if empty or missing default items
    if (!settings || settings.length === 0) {
      await seedDefaultPrices()
      settings = await PriceSetting.find({}).sort({ pageCount: 1 })
    }

    res.status(200).json({
      success: true,
      data: settings,
    })
  } catch (error) {
    console.error('Error in getPricing:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching pricing' })
  }
}

/**
 * @desc    Get active page pricing settings (Public customer storefront)
 * @route   GET /api/pricing
 * @access  Public
 */
export const getActivePricing = async (req, res) => {
  try {
    let settings = await PriceSetting.find({ isActive: true }).sort({ pageCount: 1 })

    if (!settings || settings.length === 0) {
      await seedDefaultPrices()
      settings = await PriceSetting.find({ isActive: true }).sort({ pageCount: 1 })
    }

    res.status(200).json({
      success: true,
      data: settings,
    })
  } catch (error) {
    console.error('Error in getActivePricing:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching active pricing' })
  }
}

/**
 * @desc    Update single pricing item
 * @route   PUT /api/admin/pricing/:id
 * @access  Private/Admin
 */
export const updatePricing = async (req, res) => {
  try {
    const { id } = req.params
    const { price, isActive, pageCount } = req.body

    let setting = null
    if (isValidObjectId(id)) {
      setting = await PriceSetting.findById(id)
    } else if (!isNaN(Number(id))) {
      setting = await PriceSetting.findOne({ pageCount: Number(id) })
    }

    if (!setting) {
      return res.status(404).json({ success: false, message: 'Pricing setting not found' })
    }

    if (price !== undefined) {
      const num = Number(price)
      if (isNaN(num) || num < 0) {
        return res.status(400).json({ success: false, message: 'Price must be a valid non-negative number' })
      }
      setting.price = num
    }

    if (isActive !== undefined) {
      setting.isActive = Boolean(isActive)
    }

    if (pageCount !== undefined && Number(pageCount) > 0) {
      setting.pageCount = Number(pageCount)
    }

    const updated = await setting.save()

    res.status(200).json({
      success: true,
      message: `Pricing for ${updated.pageCount} pages updated to ₹${updated.price}`,
      data: updated,
    })
  } catch (error) {
    console.error('Error in updatePricing:', error)
    res.status(500).json({ success: false, message: 'Server error while updating pricing' })
  }
}

/**
 * @desc    Batch update all page pricing settings
 * @route   PUT /api/admin/pricing
 * @access  Private/Admin
 */
export const updateAllPricing = async (req, res) => {
  try {
    const { pricing } = req.body

    if (!pricing || !Array.isArray(pricing)) {
      return res.status(400).json({
        success: false,
        message: 'Pricing array is required',
      })
    }

    const updatedList = []

    for (const item of pricing) {
      const pageCount = Number(item.pageCount)
      const price = Number(item.price)

      if (isNaN(pageCount) || isNaN(price) || price < 0) {
        continue
      }

      const updated = await PriceSetting.findOneAndUpdate(
        { pageCount },
        { 
          price, 
          isActive: item.isActive !== undefined ? Boolean(item.isActive) : true 
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
      updatedList.push(updated)
    }

    // Sort ascending by pageCount
    updatedList.sort((a, b) => a.pageCount - b.pageCount)

    res.status(200).json({
      success: true,
      message: 'All pricing settings updated successfully',
      data: updatedList,
    })
  } catch (error) {
    console.error('Error in updateAllPricing:', error)
    res.status(500).json({ success: false, message: 'Server error while updating pricing' })
  }
}
