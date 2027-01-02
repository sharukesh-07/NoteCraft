import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import dns from 'node:dns'
import bcrypt from 'bcryptjs'
import User from './models/User.js'

// DNS workaround
dns.setServers(['1.1.1.1', '8.8.8.8'])

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') })

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/notecraft'

const ADMIN_EMAIL = 'admin@notecraft.com'
const ADMIN_PASSWORD = 'Admin@12345'
const ADMIN_NAME = 'NoteCraft Admin'
const ADMIN_PHONE = '9876543210'

async function seedAdmin() {
  try {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGO_URI)
    console.log('Connected to MongoDB.')

    // Generate bcrypt hash using salt factor 10 (same as User model)
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt)

    const existingUser = await User.findOne({ email: ADMIN_EMAIL })

    if (existingUser) {
      console.log(`User found with email "${ADMIN_EMAIL}". Updating role to ADMIN and resetting password...`)

      // Update role and password directly in MongoDB with hashed password, keeping existing name/phone intact
      await User.updateOne(
        { _id: existingUser._id },
        {
          $set: {
            role: 'ADMIN',
            password: hashedPassword,
          },
        }
      )
      console.log(`✅ Admin role and password updated successfully for existing user: ${ADMIN_EMAIL}`)
    } else {
      console.log(`Creating new ADMIN user: ${ADMIN_EMAIL}...`)
      // User.create invokes pre('save') which hashes plain text password
      const newAdmin = await User.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        phone: ADMIN_PHONE,
        password: ADMIN_PASSWORD,
        role: 'ADMIN',
      })
      console.log(`✅ Created new Admin user successfully: ${newAdmin.email}`)
    }

    // Verify authentication match
    const verifyUser = await User.findOne({ email: ADMIN_EMAIL }).select('+password')
    const isMatch = await verifyUser.matchPassword(ADMIN_PASSWORD)
    console.log(`🔒 Password verification test: ${isMatch ? 'PASSED (Match OK)' : 'FAILED'}`)
    console.log(`👑 User role: ${verifyUser.role}`)

    await mongoose.connection.close()
    console.log('Database connection closed.')
    process.exit(0)
  } catch (error) {
    console.error(`❌ Error seeding admin: ${error.message}`)
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close()
    }
    process.exit(1)
  }
}

seedAdmin()

