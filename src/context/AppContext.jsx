import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { fetchPagePrices, DEFAULT_PAGE_PRICES } from '../services/pricingService'
import { setDynamicPrices, getPagePrice as calcGetPagePrice } from '../utils/priceCalculator'

const AppContext = createContext()

const CART_STORAGE_KEY = 'notecraft_cart_v1'
const WISHLIST_STORAGE_KEY = 'notecraft_wishlist'

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadWishlistFromStorage() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function AppProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => loadWishlistFromStorage())
  const [cart, setCart] = useState(() => loadCartFromStorage())
  const [pagePrices, setPagePrices] = useState({ ...DEFAULT_PAGE_PRICES })

  const refreshPricing = useCallback(async () => {
    const res = await fetchPagePrices()
    if (res.success && res.data) {
      setPagePrices(res.data)
      setDynamicPrices(res.data)
    }
  }, [])

  useEffect(() => {
    refreshPricing()
  }, [refreshPricing])

  // Persist cart to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // quota exceeded — silently ignore
    }
  }, [cart])

  // Persist wishlist to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist))
    } catch {
      // quota exceeded — silently ignore
    }
  }, [wishlist])

  // Simple state for passing order data from Checkout to OrderSuccess
  const [lastOrder, setLastOrder] = useState(() => {
    try {
      const raw = localStorage.getItem('notecraft_last_order')
      if (!raw) return null
      return JSON.parse(raw)
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      if (lastOrder) {
        localStorage.setItem('notecraft_last_order', JSON.stringify(lastOrder))
      } else {
        localStorage.removeItem('notecraft_last_order')
      }
    } catch {}
  }, [lastOrder])

  // Orders persistence array
  const [orders, setOrders] = useState(() => {
    try {
      const raw = localStorage.getItem('notecraft_orders')
      if (!raw) return []
      return JSON.parse(raw)
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('notecraft_orders', JSON.stringify(orders))
    } catch {}
  }, [orders])

  const addOrder = (order) => {
    setOrders((prev) => [order, ...prev]) // newest first
  }

  const addToCart = (item) => {
    setCart((prev) => [...prev, item])
  }

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId))
  }

  const clearCart = () => setCart([])

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }

  const isInWishlist = (productId) => wishlist.includes(productId)

  const getPagePrice = (count) => {
    return calcGetPagePrice(count, pagePrices)
  }

  // Total number of notebook units across all cart items (not unique items)
  const cartTotalQty = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0)

  return (
    <AppContext.Provider
      value={{
        wishlist,
        cart,
        lastOrder,
        orders,
        pagePrices,
        getPagePrice,
        refreshPricing,
        setLastOrder,
        addOrder,
        setCart,
        addToCart,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        wishlistCount: wishlist.length,
        cartCount: cart.length,       // unique line items
        cartTotalQty,                 // sum of all quantities
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    return {
      wishlist: [],
      cart: [],
      lastOrder: null,
      orders: [],
      setLastOrder: () => {},
      addOrder: () => {},
      toggleWishlist: () => {},
      isInWishlist: () => false,
      wishlistCount: 0,
      cartCount: 0,
      cartTotalQty: 0,
    }
  }
  return context
}
