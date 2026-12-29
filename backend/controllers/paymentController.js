import crypto from 'crypto'
import Razorpay from 'razorpay'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'

/**
 * Initialize Razorpay instance safely
 */
function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim()
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()

  if (
    !keyId ||
    !keySecret ||
    keyId === 'rzp_test_placeholder' ||
    keySecret === 'rzp_test_secret_placeholder' ||
    keyId === '' ||
    keySecret === ''
  ) {
    return null
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  })
}

/**
 * Create Razorpay Order
 * @route POST /api/payment/create-order
 */
export const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' })
    }

    let order = null
    if (mongoose.Types.ObjectId.isValid(orderId)) {
      order = await Order.findById(orderId)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: orderId })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    // Ensure user ownership
    if (req.user && req.user.role !== 'ADMIN' && order.userId) {
      if (order.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to access this order' })
      }
    }

    if (order.paymentStatus === 'PAID') {
      return res.status(400).json({ success: false, message: 'This order is already paid' })
    }

    if (order.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Cannot initiate payment for a cancelled order' })
    }

    const razorpay = getRazorpayInstance()
    if (!razorpay) {
      return res.status(400).json({
        success: false,
        message:
          'Razorpay payment gateway is not configured with valid API keys. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env',
      })
    }

    // Backend-authoritative amount in paise (1 INR = 100 paise)
    const amountInPaise = Math.round(order.totalAmount * 100)

    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${order.orderNumber.replace(/[^a-zA-Z0-9_-]/g, '')}`,
      notes: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        userId: req.user ? req.user._id.toString() : 'guest',
      },
    })

    // Store the razorpay order ID on the MongoDB order
    order.razorpayOrderId = rzpOrder.id
    order.paymentMethod = 'ONLINE'
    await order.save()

    return res.status(200).json({
      success: true,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order._id,
      orderNumber: order.orderNumber,
    })
  } catch (error) {
    console.error('Error creating Razorpay order:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating payment order',
    })
  }
}

/**
 * Verify Razorpay Payment Signature
 * @route POST /api/payment/verify
 */
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment verification parameters',
      })
    }

    let order = null
    if (mongoose.Types.ObjectId.isValid(orderId)) {
      order = await Order.findById(orderId)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: orderId })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    // Ensure user ownership
    if (req.user && req.user.role !== 'ADMIN' && order.userId) {
      if (order.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to verify this order' })
      }
    }

    // Duplicate verification protection (Idempotency)
    if (order.paymentStatus === 'PAID' && order.razorpayPaymentId === razorpay_payment_id) {
      return res.status(200).json({
        success: true,
        message: 'Payment has already been verified and processed',
        data: order,
      })
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keySecret || keySecret === 'rzp_test_secret_placeholder') {
      return res.status(500).json({
        success: false,
        message: 'Razorpay secret key is not configured on server',
      })
    }

    // Generate expected HMAC-SHA256 signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(body.toString())
      .digest('hex')

    const isSignatureValid = expectedSignature === razorpay_signature

    if (!isSignatureValid) {
      order.paymentStatus = 'FAILED'
      await order.save()

      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Verification failed.',
      })
    }

    // Mark as PAID and CONFIRMED
    order.paymentStatus = 'PAID'
    order.status = 'CONFIRMED'
    order.razorpayOrderId = razorpay_order_id
    order.razorpayPaymentId = razorpay_payment_id
    order.razorpaySignature = razorpay_signature

    const updatedOrder = await order.save()

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: updatedOrder,
    })
  } catch (error) {
    console.error('Error verifying payment:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while verifying payment',
    })
  }
}

/**
 * Handle Payment Failure or Cancellation
 * @route POST /api/payment/failure
 */
export const handlePaymentFailure = async (req, res) => {
  try {
    const { orderId, error: paymentError } = req.body

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' })
    }

    let order = null
    if (mongoose.Types.ObjectId.isValid(orderId)) {
      order = await Order.findById(orderId)
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: orderId })
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    // If order was already paid, do not mark failed
    if (order.paymentStatus === 'PAID') {
      return res.status(200).json({ success: true, message: 'Order is already marked paid', data: order })
    }

    order.paymentStatus = 'FAILED'

    // If payment failed/cancelled and status is still PENDING, cancel and restore stock
    if (order.status === 'PENDING') {
      order.status = 'CANCELLED'
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        })
      }
    }

    await order.save()

    return res.status(200).json({
      success: true,
      message: 'Payment failure recorded and inventory restored',
      data: order,
    })
  } catch (error) {
    console.error('Error recording payment failure:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error while handling payment failure',
    })
  }
}
