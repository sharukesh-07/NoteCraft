import express from 'express'
import {
  getDashboardStats,
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  getAdminStock,
  updateProductStock,
  adjustProductStock,
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  getPricing,
  updatePricing,
  updateAllPricing,
} from '../controllers/adminController.js'
import { protect } from '../middleware/authMiddleware.js'
import { admin } from '../middleware/adminMiddleware.js'

const router = express.Router()

// Apply protect & admin to all admin routes
router.use(protect, admin)

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
router.get('/dashboard', getDashboardStats)

// ─── Product Management ───────────────────────────────────────────────────────
router.route('/products')
  .get(getAdminProducts)
  .post(createAdminProduct)

router.route('/products/:id')
  .put(updateAdminProduct)
  .delete(deleteAdminProduct)

router.put('/products/:id/stock', updateProductStock)

// ─── Stock Management ─────────────────────────────────────────────────────────
router.get('/stock', getAdminStock)
router.put('/stock/:productId', updateProductStock)
router.post('/stock/:productId/adjust', adjustProductStock)

// ─── Order Management ─────────────────────────────────────────────────────────
router.route('/orders')
  .get(getAdminOrders)

router.route('/orders/:id')
  .get(getAdminOrderById)

router.put('/orders/:id/status', updateAdminOrderStatus)

// ─── Pricing Management ───────────────────────────────────────────────────────
router.route('/pricing')
  .get(getPricing)
  .put(updateAllPricing)

router.put('/pricing/:id', updatePricing)

export default router
