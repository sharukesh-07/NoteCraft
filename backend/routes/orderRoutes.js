import express from 'express'
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController.js'
import { protect, optionalAuth } from '../middleware/authMiddleware.js'

const router = express.Router()

router.route('/')
  .post(optionalAuth, createOrder)
  .get(getOrders)

// Important: my-orders route must come BEFORE /:id route
router.route('/my-orders')
  .get(protect, getMyOrders)

router.route('/:id')
  .get(optionalAuth, getOrderById)

router.route('/:id/status')
  .put(updateOrderStatus)

router.route('/:id/cancel')
  .put(optionalAuth, cancelOrder)

export default router
