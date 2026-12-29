import staticProducts from '../data/products.js'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/**
 * Normalizes a MongoDB or static product object so all frontend components
 * receive a consistent structure.
 * @param {Object} product
 * @returns {Object} normalized product
 */
export function normalizeProduct(product) {
  if (!product) return null
  const stableId = product._id ? String(product._id) : String(product.id)
  return {
    ...product,
    _id: stableId,
    id: stableId, // Ensure backward compatibility with UI components expecting product.id
    name: product.name || '',
    type: product.type || 'ruled',
    description: product.description || '',
    price: typeof product.price === 'number' ? product.price : 25,
    pages: typeof product.pages === 'number' ? product.pages : 80,
    image: product.image || '',
    stock: typeof product.stock === 'number' ? product.stock : 100,
    category: product.category || 'Notebooks',
    rating: product.rating || 4.8,
    featured: product.featured !== undefined ? product.featured : true,
    isActive: product.isActive !== undefined ? product.isActive : true,
  }
}

/**
 * Fetch all active products from MongoDB API.
 * Falls back to static dataset if server is unreachable.
 * @returns {Promise<{ success: boolean, data: Array, count: number, error?: string }>}
 */
export async function getProducts() {
  try {
    const response = await fetch(`${API_BASE_URL}/products`)
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`)
    }
    const result = await response.json()

    if (result && result.success && Array.isArray(result.data)) {
      const normalizedData = result.data.map(normalizeProduct)
      return {
        success: true,
        count: normalizedData.length,
        data: normalizedData,
      }
    }

    return {
      success: true,
      count: 0,
      data: [],
    }
  } catch (error) {
    console.warn(`⚠️ Failed to fetch products from backend API (${error.message}).`)
    // Safe fallback to static products data if backend is offline
    const normalizedStatic = staticProducts.map(normalizeProduct)
    return {
      success: false,
      message: 'Unable to load products. Please try again.',
      count: normalizedStatic.length,
      data: normalizedStatic,
      isFallback: true,
    }
  }
}

/**
 * Fetch a single product by MongoDB _id or type parameter.
 * @param {string} id
 * @returns {Promise<{ success: boolean, data: Object|null, error?: string }>}
 */
export async function getProductById(id) {
  if (!id) return { success: false, data: null, message: 'Invalid product ID' }

  try {
    const response = await fetch(`${API_BASE_URL}/products/${id}`)
    if (response.ok) {
      const result = await response.json()
      if (result && result.success && result.data) {
        return {
          success: true,
          data: normalizeProduct(result.data),
        }
      }
    }

    // If fetch by ID failed or returned 404, fetch all products and search by _id, id, or type
    const allProductsResult = await getProducts()
    if (allProductsResult.data && allProductsResult.data.length > 0) {
      const found = allProductsResult.data.find(
        (p) => p._id === id || p.id === id || p.type === id
      )
      if (found) {
        return {
          success: true,
          data: found,
        }
      }
    }

    return {
      success: false,
      data: null,
      message: 'Product not found',
    }
  } catch (error) {
    console.warn(`⚠️ Failed to fetch product ${id} (${error.message}).`)
    // Search fallback static products
    const foundStatic = staticProducts.find(
      (p) => p.id === id || p.type === id || p._id === id
    )
    if (foundStatic) {
      return {
        success: true,
        data: normalizeProduct(foundStatic),
        isFallback: true,
      }
    }

    return {
      success: false,
      data: null,
      message: 'Unable to load product. Please try again.',
    }
  }
}
