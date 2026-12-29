import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Explicitly load .env from backend directory
dotenv.config({ path: path.join(__dirname, '.env') })

import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'

import productRoutes from './routes/productRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import pricingRoutes from './routes/pricingRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import { seedDefaultPrices } from './services/pricingService.js'

// ─── Create Express App ──────────────────────────────────────────────────────
const app = express()

// ─── Core Middleware ─────────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
]

if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL.split(',').forEach((url) => {
    const trimmed = url.trim()
    if (trimmed && !allowedOrigins.includes(trimmed)) {
      allowedOrigins.push(trimmed)
    }
  })
}

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}

app.use(cors(corsOptions))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'NoteCraft API is running',
  })
})

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/pricing', pricingRoutes)
app.use('/api/payment', paymentRoutes)

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(notFoundHandler)
app.use(errorHandler)

// ─── Start Server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000

async function startServer() {
  try {
    await connectDB()
    await seedDefaultPrices()
    app.listen(PORT, () => {
      console.log(`NoteCraft backend running on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error(`\n⚠️ Backend server startup stopped because MongoDB is not running.`)
    console.error(`Please ensure MongoDB service is installed and running on your system (mongodb://127.0.0.1:27017).`)
    process.exit(1)
  }
}

startServer()

