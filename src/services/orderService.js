import { getToken } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/**
 * Helper to build auth headers
 */
function getHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

/**
 * Create a new order
 * @param {Object} orderData 
 * @returns {Promise<Object>}
 */
export async function createOrder(orderData) {
  try {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData),
    })
    return await response.json()
  } catch (error) {
    console.error('Error in createOrder:', error)
    return { success: false, message: 'Network error. Unable to place order.' }
  }
}

/**
 * Get orders for currently logged in user
 * @returns {Promise<Object>}
 */
export async function getMyOrders() {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/my-orders`, {
      headers: getHeaders(),
    })
    return await response.json()
  } catch (error) {
    console.error('Error in getMyOrders:', error)
    return { success: false, message: 'Network error. Unable to fetch your orders.' }
  }
}

/**
 * Get an order by ID or order number
 * @param {string} id 
 * @returns {Promise<Object>}
 */
export async function getOrderById(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      headers: getHeaders(),
    })
    return await response.json()
  } catch (error) {
    console.error('Error in getOrderById:', error)
    return { success: false, message: 'Network error. Unable to fetch order.' }
  }
}

/**
 * Get all orders (Admin or fallback)
 * @returns {Promise<Object>}
 */
export async function getOrders() {
  try {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      headers: getHeaders(),
    })
    return await response.json()
  } catch (error) {
    console.error('Error in getOrders:', error)
    return { success: false, message: 'Network error. Unable to fetch orders.' }
  }
}

/**
 * Cancel an order
 * @param {string} id 
 * @returns {Promise<Object>}
 */
export async function cancelOrder(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/${id}/cancel`, {
      method: 'PUT',
      headers: getHeaders(),
    })
    return await response.json()
  } catch (error) {
    console.error('Error in cancelOrder:', error)
    return { success: false, message: 'Network error. Unable to cancel order.' }
  }
}

/**
 * Update order status
 * @param {string} id 
 * @param {string} status 
 * @returns {Promise<Object>}
 */
export async function updateOrderStatus(id, status) {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    })
    return await response.json()
  } catch (error) {
    console.error('Error in updateOrderStatus:', error)
    return { success: false, message: 'Network error. Unable to update order status.' }
  }
}
