import Order from '../models/Order.js'
import Product from '../models/Product.js'
import mongoose from 'mongoose'
import { getPagePricesMap } from '../services/pricingService.js'

/**
 * Generate unique order number (e.g. NC-YYYYMMDD-XXXX)
 */
async function generateOrderNumber() {
  const date = new Date()
  const dateString = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  // Find the last order created today to increment the sequence
  const lastOrder = await Order.findOne({
    orderNumber: new RegExp(`^NC-${dateString}-`)
  }).sort({ createdAt: -1 })

  let seq = 1
  if (lastOrder && lastOrder.orderNumber) {
    const parts = lastOrder.orderNumber.split('-')
    if (parts.length === 3) {
      seq = parseInt(parts[2], 10) + 1
    }
  }

  const paddedSeq = seq.toString().padStart(4, '0')
  return `NC-${dateString}-${paddedSeq}`
}

/**
 * Create Order
 * @route POST /api/orders
 */
export const createOrder = async (req, res) => {
  try {
    const { customer, shippingAddress, items, paymentMethod } = req.body

    // Basic Validation
    if (!customer || !customer.name || !customer.phone) {
      return res.status(400).json({ success: false, message: 'Invalid customer details' })
    }
    if (!shippingAddress || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode) {
      return res.status(400).json({ success: false, message: 'Invalid shipping address' })
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item' })
    }

    const validPaymentMethods = ['COD', 'ONLINE']
    const method = validPaymentMethods.includes(paymentMethod) ? paymentMethod : 'COD'

    const orderItems = []
    let subtotal = 0

    // Load dynamic authoritative pricing from database
    const pagePrices = await getPagePricesMap()

    // Validate and process each item
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity < 1) {
        return res.status(400).json({ success: false, message: 'Invalid item data (missing productId or invalid quantity)' })
      }

      const product = await Product.findById(item.productId)
      
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.productId}` })
      }
      if (!product.isActive) {
        return res.status(400).json({ success: false, message: `Product is not active: ${product.name}` })
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` })
      }

      // Page-based pricing validation
      const pages = Number(item.pages) || 80
      const unitPrice = pagePrices[pages]
      if (unitPrice === undefined || unitPrice === null) {
        return res.status(400).json({
          success: false,
          message: `Invalid page count: ${pages}. Valid options: ${Object.keys(pagePrices).join(', ')}`,
        })
      }

      // Calculate authoritative prices
      const totalPrice = unitPrice * item.quantity

      orderItems.push({
        productId: product._id,
        productName: product.name,
        productType: product.type || item.notebookType,
        pages: pages,
        quantity: item.quantity,
        unitPrice: unitPrice,
        totalPrice: totalPrice,
        customization: item.customization || {}
      })

      subtotal += totalPrice
    }

    const shippingCharge = 0 // Fixed to 0 for now as per rules
    const totalAmount = subtotal + shippingCharge
    const orderNumber = await generateOrderNumber()

    // Determine userId if user is logged in
    const userId = req.user ? req.user._id : null

    const order = new Order({
      orderNumber,
      userId,
      customer,
      shippingAddress,
      items: orderItems,
      subtotal,
      shippingCharge,
      totalAmount,
      paymentMethod: method,
      paymentStatus: 'PENDING',
      status: 'PENDING'
    })

    const savedOrder = await order.save()

    // Reduce stock for products
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      })
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: savedOrder
    })

  } catch (error) {
    console.error('Error creating order:', error)
    res.status(500).json({ success: false, message: 'Server error while creating order' })
  }
}

/**
 * Get Orders for the logged in user
 * @route GET /api/orders/my-orders
 */
export const getMyOrders = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized' })
    }

    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    })
  } catch (error) {
    console.error('Error fetching user orders:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching your orders' })
  }
}

/**
 * Get Order by ID or Order Number
 * @route GET /api/orders/:id
 */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params
    let order = null

    if (mongoose.Types.ObjectId.isValid(id)) {
      order = await Order.findById(id)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: id })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    // Check ownership if user is logged in and not admin
    if (req.user && req.user.role !== 'ADMIN' && order.userId) {
      if (order.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this order' })
      }
    }

    res.status(200).json({ success: true, data: order })
  } catch (error) {
    console.error('Error fetching order by ID:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching order' })
  }
}

/**
 * Get all orders (Admin only)
 * @route GET /api/orders
 */
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 })
    res.status(200).json({ success: true, count: orders.length, data: orders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    res.status(500).json({ success: false, message: 'Server error while fetching orders' })
  }
}

/**
 * Update Order Status
 * @route PUT /api/orders/:id/status
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' })
    }

    let order = null
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      order = await Order.findById(req.params.id)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: req.params.id })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    order.status = status
    const updatedOrder = await order.save()

    res.status(200).json({ success: true, message: 'Order status updated', data: updatedOrder })
  } catch (error) {
    console.error('Error updating order status:', error)
    res.status(500).json({ success: false, message: 'Server error while updating order status' })
  }
}

/**
 * Cancel Order
 * @route PUT /api/orders/:id/cancel
 */
export const cancelOrder = async (req, res) => {
  try {
    let order = null
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      order = await Order.findById(req.params.id)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: req.params.id })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Order cannot be cancelled because it is already ${order.status.toLowerCase()}` 
      })
    }

    order.status = 'CANCELLED'
    const updatedOrder = await order.save()

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity }
      })
    }

    res.status(200).json({ success: true, message: 'Order cancelled successfully', data: updatedOrder })
  } catch (error) {
    console.error('Error cancelling order:', error)
    res.status(500).json({ success: false, message: 'Server error while cancelling order' })
  }
}
