/**
 * notFoundHandler — catch-all for undefined API routes.
 * Must be registered AFTER all valid routes.
 */
export function notFoundHandler(req, res, _next) {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  })
}

/**
 * errorHandler — global Express error-handling middleware.
 * Returns a JSON response instead of the default HTML error page.
 */
export function errorHandler(err, _req, res, _next) {
  console.error(`❌ ${err.stack || err.message || err}`)

  const statusCode =
    err.status ||
    err.statusCode ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500)

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
}
