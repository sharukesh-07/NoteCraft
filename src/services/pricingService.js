const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE_URL = rawBaseUrl.endsWith('/') ? rawBaseUrl.slice(0, -1) : rawBaseUrl

export const DEFAULT_PAGE_PRICES = {
  80: 25,
  160: 50,
  200: 65,
  240: 80,
}

/**
 * Fetch authoritative page prices from backend
 * @returns {Promise<Object>} Map of { 80: 25, 160: 50, 200: 65, 240: 80, ... }
 */
export async function fetchPagePrices() {
  try {
    const res = await fetch(`${API_BASE_URL}/pricing`)
    if (!res.ok) {
      return { success: false, data: { ...DEFAULT_PAGE_PRICES } }
    }
    const json = await res.json()
    if (json.success && Array.isArray(json.data)) {
      const priceMap = {}
      for (const item of json.data) {
        if (item.isActive !== false) {
          priceMap[Number(item.pageCount)] = Number(item.price)
        }
      }
      return { success: true, data: { ...DEFAULT_PAGE_PRICES, ...priceMap } }
    }
    return { success: false, data: { ...DEFAULT_PAGE_PRICES } }
  } catch (error) {
    console.warn('Could not fetch dynamic prices, using defaults:', error.message)
    return { success: false, data: { ...DEFAULT_PAGE_PRICES } }
  }
}
