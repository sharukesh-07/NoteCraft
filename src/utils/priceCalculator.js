/**
 * priceCalculator.js
 * Pure pricing functions — no side effects, no UI, no GST/shipping yet.
 * All functions always return a finite number (never NaN).
 */

import { pagePrices as defaultPrices } from '../data/priceSettings'

let dynamicPrices = { ...defaultPrices }

/**
 * Update the active in-memory price map
 * @param {Object} priceMap 
 */
export function setDynamicPrices(priceMap) {
  if (priceMap && typeof priceMap === 'object') {
    dynamicPrices = { ...defaultPrices, ...priceMap }
  }
}

/**
 * Clamp quantity to a minimum of 1.
 * @param {number} qty
 * @returns {number}
 */
function safeQty(qty) {
  const n = Number(qty)
  if (!isFinite(n) || n < 1) return 1
  return Math.floor(n)
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Return the unit price (₹) for a given page count.
 * Returns 0 for any invalid / unlisted page count.
 *
 * @param {number|string} pageCount
 * @param {Object} [customMap]
 * @returns {number}
 */
export function getPagePrice(pageCount, customMap) {
  const map = customMap || dynamicPrices
  const price = map[Number(pageCount)]
  if (typeof price === 'number') return price
  const fallback = defaultPrices[Number(pageCount)]
  return typeof fallback === 'number' ? fallback : 0
}

/**
 * Calculate the total price for one line item.
 * Quantity is clamped to a minimum of 1.
 * Returns 0 if the page count is invalid.
 *
 * @param {number|string} pageCount  - e.g. 80, 160, 200, 240
 * @param {number}        quantity   - number of notebooks
 * @param {Object}        [customMap]
 * @returns {number}  total price in ₹
 */
export function calculateNotebookPrice(pageCount, quantity, customMap) {
  const unitPrice = getPagePrice(pageCount, customMap)
  if (unitPrice === 0) return 0
  return unitPrice * safeQty(quantity)
}

/**
 * Calculate the cart subtotal across all items.
 * Each item must have: { pageCount, quantity }
 * Items with invalid page counts contribute ₹0.
 *
 * @param {Array<{pageCount: number, quantity: number}>} items
 * @param {Object} [customMap]
 * @returns {number} subtotal in ₹
 */
export function calculateCartSubtotal(items, customMap) {
  if (!Array.isArray(items) || items.length === 0) return 0
  return items.reduce((sum, item) => {
    const pageCount = item?.pageCount || item?.pages
    const unitPrice = getPagePrice(pageCount, customMap) || Number(item?.unitPrice) || 0
    const qty = safeQty(item?.quantity)
    return sum + unitPrice * qty
  }, 0)
}

// ─── Cart Item Structure (JSDoc only — no class/schema needed yet) ───────────
/**
 * @typedef {Object} CartItem
 * @property {string} productId    - matches products.js id
 * @property {string} productName  - display name
 * @property {string} notebookType - from notebookOptions.notebookTypes[].id
 * @property {number} pageCount    - 80 | 160 | 200 | 240
 * @property {string} coverType    - 'default' | 'upload'
 * @property {string} coverImage   - URL or base64; empty string if default cover
 * @property {string} customerName - printed on the cover (optional)
 * @property {number} quantity     - minimum 1
 * @property {number} unitPrice    - ₹ per notebook (from getPagePrice)
 * @property {number} totalPrice   - unitPrice × quantity
 */
