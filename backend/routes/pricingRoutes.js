import express from 'express'
import { getActivePricing } from '../controllers/adminController.js'

const router = express.Router()

// Public endpoint for customers to get active page prices
router.get('/', getActivePricing)

export default router

