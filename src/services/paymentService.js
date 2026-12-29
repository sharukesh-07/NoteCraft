import { getToken } from './authService'

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl

/**
 * Build auth headers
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
 * Dynamically loads the Razorpay Checkout script if not already present
 * @returns {Promise<boolean>}
 */
export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      return resolve(true)
    }

    const existingScript = document.getElementById('razorpay-checkout-script')
    if (existingScript) {
      existingScript.onload = () => resolve(true)
      existingScript.onerror = () => resolve(false)
      return
    }

    const script = document.createElement('script')
    script.id = 'razorpay-checkout-script'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => {
      console.error('Failed to load Razorpay SDK')
      resolve(false)
    }
    document.body.appendChild(script)
  })
}

/**
 * Create a Razorpay order from backend
 * @param {string} orderId 
 * @returns {Promise<{success: boolean, razorpayOrderId?: string, amount?: number, currency?: string, keyId?: string, message?: string}>}
 */
export async function createRazorpayOrder(orderId) {
  try {
    const res = await fetch(`${API_BASE_URL}/payment/create-order`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ orderId }),
    })
    return await res.json()
  } catch (error) {
    console.error('Error in createRazorpayOrder:', error)
    return {
      success: false,
      message: 'Unable to connect to payment server. Please check your connection.',
    }
  }
}

/**
 * Verify Razorpay payment signature with backend
 * @param {Object} paymentData - { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId }
 * @returns {Promise<{success: boolean, message?: string, data?: Object}>}
 */
export async function verifyRazorpayPayment(paymentData) {
  try {
    const res = await fetch(`${API_BASE_URL}/payment/verify`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(paymentData),
    })
    return await res.json()
  } catch (error) {
    console.error('Error in verifyRazorpayPayment:', error)
    return {
      success: false,
      message: 'Payment verification failed due to network error.',
    }
  }
}

/**
 * Report payment failure or user cancellation to backend
 * @param {string} orderId 
 * @param {Object} [errorDetails] 
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function reportPaymentFailure(orderId, errorDetails = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/payment/failure`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ orderId, error: errorDetails }),
    })
    return await res.json()
  } catch (error) {
    console.error('Error reporting payment failure:', error)
    return { success: false, message: 'Could not record payment failure' }
  }
}
