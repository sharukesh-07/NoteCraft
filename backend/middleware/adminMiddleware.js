/**
 * Admin role verification middleware.
 * Verifies that the authenticated req.user has role 'ADMIN'.
 * Returns 403 Forbidden if not an admin.
 */
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    return next()
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied: Requires administrator privileges',
  })
}

export default admin
