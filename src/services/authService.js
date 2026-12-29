const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl

const TOKEN_KEY = 'notecraft_token'
const USER_KEY = 'notecraft_user'

/**
 * Get stored token
 */
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null
  } catch {
    return null
  }
}

/**
 * Get stored user info from localStorage
 */
export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * Save auth data
 */
export function setAuthData(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch (error) {
    console.error('Error saving auth data to localStorage:', error)
  }
}

/**
 * Clear stored auth data
 */
export function clearAuthData() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch (error) {
    console.error('Error clearing auth data:', error)
  }
}

/**
 * Register a new user
 * @param {Object} userData - { name, email, phone, password }
 */
export async function register(userData) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    })

    let data
    try {
      data = await response.json()
    } catch {
      data = {
        success: false,
        message: `Server returned status ${response.status} with non-JSON response.`,
      }
    }

    if (response.ok && data.success && data.data?.token) {
      setAuthData(data.data.token, data.data.user)
    }
    return data
  } catch (error) {
    console.error('Error in authService.register:', error)
    return {
      success: false,
      message: error.message?.includes('Failed to fetch')
        ? 'Unable to connect to server. Please verify backend is running on port 5000.'
        : error.message || 'Network error. Registration failed.',
    }
  }
}

/**
 * Login user
 * @param {Object} credentials - { email, password }
 */
export async function login(credentials) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    })

    let data
    try {
      data = await response.json()
    } catch {
      data = {
        success: false,
        message: `Server returned status ${response.status} with non-JSON response.`,
      }
    }

    if (response.ok && data.success && data.data?.token) {
      setAuthData(data.data.token, data.data.user)
    }
    return data
  } catch (error) {
    console.error('Error in authService.login:', error)
    return {
      success: false,
      message: error.message?.includes('Failed to fetch')
        ? 'Unable to connect to server. Please verify backend is running on port 5000.'
        : error.message || 'Network error. Login failed.',
    }
  }
}

/**
 * Get current logged in user profile from API using stored token
 */
export async function getCurrentUser() {
  const token = getToken()
  if (!token) return { success: false, message: 'No token found' }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })

    let data
    try {
      data = await response.json()
    } catch {
      clearAuthData()
      return { success: false, message: `Server error (${response.status})` }
    }

    if (response.ok && data.success && data.data) {
      setAuthData(token, data.data)
    } else {
      clearAuthData()
    }
    return data
  } catch (error) {
    console.error('Error in authService.getCurrentUser:', error)
    return { success: false, message: error.message || 'Network error fetching user profile.' }
  }
}

/**
 * Logout
 */
export function logout() {
  clearAuthData()
}
