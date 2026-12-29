import mongoose from 'mongoose'
import Product from '../models/Product.js'

/**
 * Helper to validate if a string is a valid MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id)

/**
 * @desc    Get all active products
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true }).sort({ createdAt: -1 })
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    const product = await Product.findById(id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    res.status(200).json({
      success: true,
      data: product,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Public
 */
export const createProduct = async (req, res, next) => {
  try {
    const { name, type, description, pages, price, image, stock, category, isActive } = req.body

    // Basic field validation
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
      name,
      type,
      description: description || '',
      pages: pages !== undefined ? Number(pages) : 80,
      price: numericPrice,
      image: image || '',
      stock: stock !== undefined ? Number(stock) : 0,
      category: category || 'Notebooks',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    })

    res.status(201).json({
      success: true,
      data: product,
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message)
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      })
    }
    next(error)
  }
}

/**
 * @desc    Update an existing product
 * @route   PUT /api/products/:id
 * @access  Public
 */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    const product = await Product.findById(id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    // Update allowed fields
    const { name, type, description, pages, price, image, stock, category, isActive } = req.body

    if (name !== undefined) product.name = name
    if (type !== undefined) product.type = type
    if (description !== undefined) product.description = description
    if (pages !== undefined) product.pages = Number(pages)
    if (price !== undefined) product.price = Number(price)
    if (image !== undefined) product.image = image
    if (stock !== undefined) product.stock = Number(stock)
    if (category !== undefined) product.category = category
    if (isActive !== undefined) product.isActive = Boolean(isActive)

    const updatedProduct = await product.save()

    res.status(200).json({
      success: true,
      data: updatedProduct,
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message)
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      })
    }
    next(error)
  }
}

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Public
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    const product = await Product.findById(id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    await Product.findByIdAndDelete(id)

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    })
  } catch (error) {
    next(error)
  }
}
