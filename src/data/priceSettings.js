/**
 * priceSettings.js
 * Single source of truth for all page-count prices (₹).
 * Update prices ONLY here — nowhere else.
 */

/**
 * Price per notebook based on page count.
 * Key   → number of pages
 * Value → price in Indian Rupees (₹)
 */
export const pagePrices = {
  80:  25,
  160: 50,
  200: 65,
  240: 80,
}

/**
 * Ordered list of available page counts (ascending).
 * Derived from pagePrices so they stay in sync automatically.
 */
export const availablePageCounts = Object.keys(pagePrices)
  .map(Number)
  .sort((a, b) => a - b)
