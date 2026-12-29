import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  })
}

/**
 * Register a new user
 * @route POST /api/auth/register
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      })
    }

    const cleanEmail = email.toLowerCase().trim()

    // Check if user exists
    const userExists = await User.findOne({ email: cleanEmail })

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address',
      })
    }

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      phone: phone ? phone.trim() : '',
      password,
    })

    if (user) {
      const token = generateToken(user._id)
      return res.status(201).json({
        success: true,
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            createdAt: user.createdAt,
          },
          token,
        },
      })
    } else {
      return res.status(400).json({ success: false, message: 'Invalid user data' })
    }
  } catch (error) {
    console.error('Error in registerUser:', error)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address',
      })
    }
    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors).map((val) => val.message).join(', ')
      return res.status(400).json({
        success: false,
        message,
      })
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration',
    })
  }
}

/**
 * Login user & get token
 * @route POST /api/auth/login
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      })
    }

    // Check for user (include password field for comparison)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')

    if (user && (await user.matchPassword(password))) {
      const token = generateToken(user._id)
      return res.status(200).json({
        success: true,
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            createdAt: user.createdAt,
          },
          token,
        },
      })
    } else {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }
  } catch (error) {
    console.error('Error in loginUser:', error)
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login',
    })
  }
}

/**
 * Get current logged in user profile
 * @route GET /api/auth/me
 */
export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }
    return res.status(200).json({
      success: true,
      data: req.user,
    })
  } catch (error) {
    console.error('Error in getMe:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error fetching profile',
    })
  }
}
