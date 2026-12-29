import PriceSetting from '../models/PriceSetting.js'

// Default fallback prices
export const DEFAULT_PAGE_PRICES = {
  80: 25,
  160: 50,
  200: 65,
  240: 80,
}

/**
 * Seed default page prices if collection is empty, or synchronize stale/inactive initial defaults
 */
export async function seedDefaultPrices() {
  try {
    for (const [pageCountStr, defaultPrice] of Object.entries(DEFAULT_PAGE_PRICES)) {
      const pageCount = Number(pageCountStr)
      const existing = await PriceSetting.findOne({ pageCount })

      if (!existing) {
        await PriceSetting.create({
          pageCount,
          price: defaultPrice,
          isActive: true,
        })
        console.log(`✅ Seeded default pricing for ${pageCount} pages: ₹${defaultPrice}`)
      } else if (
        !existing.isActive &&
        ((pageCount === 80 && existing.price === 10) ||
          (pageCount === 160 && existing.price === 15) ||
          (pageCount === 200 && existing.price === 30) ||
          (pageCount === 240 && existing.price === 40))
      ) {
        // Fix the stale/inactive initial mock values in-place
        existing.price = defaultPrice
        existing.isActive = true
        await existing.save()
        console.log(`✅ Updated stale pricing for ${pageCount} pages to ₹${defaultPrice} (Active)`)
      }
    }
  } catch (error) {
    console.error('Error seeding default prices:', error.message)
  }
}

/**
 * Get map of active page prices: { 80: 25, 160: 50, ... }
 */
export async function getPagePricesMap() {
  try {
    const settings = await PriceSetting.find({ isActive: true }).sort({ pageCount: 1 })
    if (!settings || settings.length === 0) {
      return { ...DEFAULT_PAGE_PRICES }
    }

    const priceMap = {}
    for (const item of settings) {
      priceMap[item.pageCount] = item.price
    }
    return priceMap
  } catch (error) {
    console.error('Error loading page prices from DB:', error.message)
    return { ...DEFAULT_PAGE_PRICES }
  }
}

/**
 * Get unit price for a given page count from the database
 */
export async function getUnitPriceForPages(pageCount) {
  const map = await getPagePricesMap()
  const price = map[Number(pageCount)]
  return typeof price === 'number' ? price : null
}

