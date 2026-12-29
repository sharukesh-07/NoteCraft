import { getToken } from './authService'

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl

function getAdminHeaders() {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

/**
 * Handle API responses with proper JSON parsing
 */
async function handleResponse(response) {
  let data
  try {
    data = await response.json()
  } catch {
    data = {
      success: false,
      message: `Server returned status ${response.status} with non-JSON response.`,
    }
  }

  if (!response.ok && data.success !== false) {
    data.success = false
  }

  return data
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export async function getDashboardStats() {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in getDashboardStats:', error)
    return { success: false, message: error.message || 'Failed to fetch dashboard statistics' }
  }
}

// ─── Product Management ───────────────────────────────────────────────────────
export async function getAdminProducts() {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/products`, {
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in getAdminProducts:', error)
    return { success: false, message: error.message || 'Failed to fetch products' }
  }
}

export async function createAdminProduct(productData) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/products`, {
      method: 'POST',
      headers: getAdminHeaders(),
      body: JSON.stringify(productData),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in createAdminProduct:', error)
    return { success: false, message: error.message || 'Failed to create product' }
  }
}

export async function updateAdminProduct(id, productData) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/products/${id}`, {
      method: 'PUT',
      headers: getAdminHeaders(),
      body: JSON.stringify(productData),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in updateAdminProduct:', error)
    return { success: false, message: error.message || 'Failed to update product' }
  }
}

export async function deleteAdminProduct(id, permanent = false) {
  try {
    const url = permanent
      ? `${API_BASE_URL}/admin/products/${id}?permanent=true`
      : `${API_BASE_URL}/admin/products/${id}`
    const res = await fetch(url, {
      method: 'DELETE',
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in deleteAdminProduct:', error)
    return { success: false, message: error.message || 'Failed to delete product' }
  }
}

export async function getAdminStock() {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stock`, {
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in getAdminStock:', error)
    return { success: false, message: error.message || 'Failed to fetch stock' }
  }
}

export async function updateAdminStock(id, stock) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stock/${id}`, {
      method: 'PUT',
      headers: getAdminHeaders(),
      body: JSON.stringify({ stock }),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in updateAdminStock:', error)
    return { success: false, message: error.message || 'Failed to update stock' }
  }
}

export async function adjustAdminStock(id, adjustment) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stock/${id}/adjust`, {
      method: 'POST',
      headers: getAdminHeaders(),
      body: JSON.stringify({ adjustment }),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in adjustAdminStock:', error)
    return { success: false, message: error.message || 'Failed to adjust stock' }
  }
}

export async function updateProductStock(id, stock) {
  return updateAdminStock(id, stock)
}

// ─── Order Management ─────────────────────────────────────────────────────────
export async function getAdminOrders(params = {}) {
  try {
    const query = new URLSearchParams()
    if (params.status && params.status !== 'ALL') query.append('status', params.status)
    if (params.paymentMethod && params.paymentMethod !== 'ALL') query.append('paymentMethod', params.paymentMethod)
    if (params.paymentStatus && params.paymentStatus !== 'ALL') query.append('paymentStatus', params.paymentStatus)
    if (params.sort) query.append('sort', params.sort)
    if (params.search) query.append('search', params.search)

    const url = `${API_BASE_URL}/admin/orders${query.toString() ? `?${query.toString()}` : ''}`
    const res = await fetch(url, {
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in getAdminOrders:', error)
    return { success: false, message: error.message || 'Failed to fetch orders' }
  }
}

export async function getAdminOrderById(id) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/orders/${id}`, {
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in getAdminOrderById:', error)
    return { success: false, message: error.message || 'Failed to fetch order details' }
  }
}

export async function updateAdminOrderStatus(id, status) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/orders/${id}/status`, {
      method: 'PUT',
      headers: getAdminHeaders(),
      body: JSON.stringify({ status }),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in updateAdminOrderStatus:', error)
    return { success: false, message: error.message || 'Failed to update order status' }
  }
}

// ─── Pricing Management ───────────────────────────────────────────────────────
export async function getAdminPricing() {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/pricing`, {
      headers: getAdminHeaders(),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in getAdminPricing:', error)
    return { success: false, message: error.message || 'Failed to fetch pricing' }
  }
}

export async function updateAdminPricing(id, data) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/pricing/${id}`, {
      method: 'PUT',
      headers: getAdminHeaders(),
      body: JSON.stringify(data),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in updateAdminPricing:', error)
    return { success: false, message: error.message || 'Failed to update pricing' }
  }
}

export async function updateAllAdminPricing(pricingArray) {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/pricing`, {
      method: 'PUT',
      headers: getAdminHeaders(),
      body: JSON.stringify({ pricing: pricingArray }),
    })
    return await handleResponse(res)
  } catch (error) {
    console.error('Error in updateAllAdminPricing:', error)
    return { success: false, message: error.message || 'Failed to update pricing' }
  }
}
