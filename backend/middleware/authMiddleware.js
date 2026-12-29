import jwt from 'jsonwebtoken'
import User from '../models/User.js'

/**
 * Protect routes - User must be authenticated
 */
export const protect = async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET)

      req.user = await User.findById(decoded.id).select('-password')

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' })
      }

      next()
    } catch (error) {
      console.error('JWT Auth Error:', error.message)
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' })
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' })
  }
}

/**
 * Optional Auth middleware - Attaches user if token present, but doesn't block guests
 */
export const optionalAuth = async (req, _res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = await User.findById(decoded.id).select('-password')
    } catch (error) {
      req.user = null
    }
  } else {
    req.user = null
  }

  next()
}

/**
 * Admin middleware
 */
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next()
  } else {
    res.status(403).json({ success: false, message: 'Not authorized as an admin' })
  }
}
