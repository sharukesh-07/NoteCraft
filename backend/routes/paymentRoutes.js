import express from 'express'
import {
  createRazorpayOrder,
  verifyPayment,
  handlePaymentFailure,
} from '../controllers/paymentController.js'
import { protect, optionalAuth } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/create-order', optionalAuth, createRazorpayOrder)
router.post('/verify', optionalAuth, verifyPayment)
router.post('/failure', optionalAuth, handlePaymentFailure)

export default router
