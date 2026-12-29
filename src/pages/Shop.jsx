import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, SlidersHorizontal, AlertCircle, Loader2 } from 'lucide-react'
import { getProducts } from '../services/productService'
import ShopProductCard from '../components/ShopProductCard'
import { availablePageCounts } from '../data/priceSettings'
import { getPagePrice } from '../utils/priceCalculator'

const CATEGORIES = [
  { label: 'All', id: 'all' },
  { label: 'Ruled', id: 'ruled' },
  { label: 'Unruled', id: 'unruled' },
  { label: '2 Line', id: '2-line' },
  { label: '4 Line', id: '4-line' },
  { label: 'Graph', id: 'graph' },
  { label: 'Dot Grid', id: 'dot-grid' },
]

const SORT_OPTIONS = [
  { label: 'Featured', id: 'featured' },
  { label: 'Price: Low to High', id: 'price-low' },
  { label: 'Price: High to Low', id: 'price-high' },
  { label: 'Rating: High to Low', id: 'rating-high' },
  { label: 'Name: A-Z', id: 'name-asc' },
]

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export default function Shop() {
  const [productsList, setProductsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('featured')

  // Fetch products on mount
  useEffect(() => {
    let isMounted = true
    async function loadProducts() {
      setLoading(true)
      setErrorMessage('')
      const result = await getProducts()
      if (!isMounted) return

      if (result.success) {
        setProductsList(result.data)
      } else {
        setErrorMessage(result.message || 'Unable to load products. Please try again.')
      }
      setLoading(false)
    }

    loadProducts()
    return () => {
      isMounted = false
    }
  }, [])

  // Calculate starting price for price sorting
  const startingPrice = useMemo(() => {
    const minPage = availablePageCounts && availablePageCounts.length > 0 ? availablePageCounts[0] : 80
    return getPagePrice(minPage) || 25
  }, [])

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return productsList
      .filter((product) => {
        // Search filter
        const query = searchQuery.trim().toLowerCase()
        const matchesSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.type.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)

        // Category filter
        const matchesCategory =
          selectedCategory === 'all' || product.type === selectedCategory

        return matchesSearch && matchesCategory
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'featured':
            if (a.featured && !b.featured) return -1
            if (!a.featured && b.featured) return 1
            return 0
          case 'price-low':
            return (a.price || startingPrice) - (b.price || startingPrice)
          case 'price-high':
            return (b.price || startingPrice) - (a.price || startingPrice)
          case 'rating-high':
            return (b.rating || 0) - (a.rating || 0)
          case 'name-asc':
            return a.name.localeCompare(b.name)
          default:
            return 0
        }
      })
  }, [productsList, searchQuery, selectedCategory, sortBy, startingPrice])

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSortBy('featured')
  }

  const resultCount = filteredProducts.length
  const countText = `${resultCount} ${resultCount === 1 ? 'notebook' : 'notebooks'}`

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '3.5rem 1.25rem 5rem',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* ── Shop Header ──────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            textAlign: 'center',
            marginBottom: '3rem',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.7rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '0.38rem 0.9rem',
              borderRadius: '999px',
              border: '1px solid #BFDBFE',
              marginBottom: '0.85rem',
            }}
          >
            NOTEBOOK COLLECTION
          </span>

          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(2rem, 3.8vw, 2.75rem)',
              color: '#111827',
              letterSpacing: '-0.025em',
              margin: '0 0 0.75rem 0',
            }}
          >
            Find Your Perfect Notebook
          </h1>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1.05rem',
              color: '#6B7280',
              maxWidth: '560px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Explore our collection of notebooks designed for notes, ideas, study, and everyday writing.
          </p>
        </motion.div>

        {/* ── Search, Filter & Sort Controls Bar ─────────────────────── */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            marginBottom: '2.5rem',
          }}
        >
          {/* Top row: Search input + Sort dropdown */}
          <div
            style={{
              display: 'flex',
              gap: '1rem',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Search Input Box */}
            <div
              style={{
                position: 'relative',
                flex: '1',
                minWidth: '260px',
              }}
            >
              <Search
                size={18}
                color="#9CA3AF"
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notebooks..."
                style={{
                  width: '100%',
                  padding: '0.75rem 2.5rem 0.75rem 2.6rem',
                  fontSize: '0.925rem',
                  fontFamily: 'Inter, sans-serif',
                  color: '#111827',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '10px',
                  outline: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2563EB'
                  e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.12)'
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#E5E7EB'
                  e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.03)'
                }}
              />
              {searchQuery && (
                <button
                  aria-label="Clear search query"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#9CA3AF',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: '#6B7280',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <SlidersHorizontal size={15} />
                Sort by:
              </span>
              <select
                aria-label="Sort notebooks"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '0.725rem 1rem',
                  fontSize: '0.9rem',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 500,
                  color: '#111827',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '10px',
                  outline: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  transition: 'border-color 0.18s ease',
                }}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bottom row: Category Filter Chips */}
          <div
            className="category-chips-bar"
            style={{
              display: 'flex',
              gap: '0.5rem',
              overflowX: 'auto',
              paddingBottom: '0.25rem',
              scrollbarWidth: 'none',
            }}
          >
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.875rem',
                    padding: '0.5rem 1.1rem',
                    borderRadius: '999px',
                    border: isActive ? '1px solid #2563EB' : '1px solid #E5E7EB',
                    backgroundColor: isActive ? '#2563EB' : '#FFFFFF',
                    color: isActive ? '#FFFFFF' : '#374151',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    transition: 'all 0.18s ease',
                  }}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Results Count Bar ────────────────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.75rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.9rem',
              color: '#4B5563',
            }}
          >
            {!loading && countText}
          </span>

          {(searchQuery || selectedCategory !== 'all' || sortBy !== 'featured') && (
            <button
              onClick={handleClearFilters}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.825rem',
                fontWeight: 600,
                color: '#2563EB',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0.2rem 0.4rem',
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* ── Loading, Error, or Product Grid / Empty State ────────────── */}
        {loading ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
            }}
          >
            <Loader2
              size={32}
              style={{ color: '#2563EB', animation: 'spin 1s linear infinite' }}
            />
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.95rem',
                color: '#6B7280',
                margin: 0,
              }}
            >
              Loading notebooks...
            </p>
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : errorMessage ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 1.5rem',
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #FCA5A5',
              maxWidth: '500px',
              margin: '0 auto',
            }}
          >
            <AlertCircle size={36} color="#EF4444" style={{ margin: '0 auto 0.75rem' }} />
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: '1.15rem',
                color: '#111827',
                marginBottom: '0.5rem',
              }}
            >
              {errorMessage}
            </h3>
            <button
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: '0.875rem',
                padding: '0.6rem 1.25rem',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                marginTop: '0.5rem',
              }}
            >
              Try Again
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filteredProducts.length > 0 ? (
              <motion.div
                key="grid"
                className="shop-grid"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {filteredProducts.map((product) => (
                  <ShopProductCard key={product._id || product.id} product={product} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                style={{
                  textAlign: 'center',
                  padding: '5rem 1rem',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #E5E7EB',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    color: '#111827',
                    marginBottom: '0.5rem',
                  }}
                >
                  No products available
                </h3>
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.95rem',
                    color: '#6B7280',
                    marginBottom: '1.5rem',
                  }}
                >
                  Try another search or category.
                </p>
                <button
                  onClick={handleClearFilters}
                  style={{
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    padding: '0.65rem 1.4rem',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'background-color 0.18s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
                >
                  Clear Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Grid & Mobile Layout CSS */}
      <style>{`
        .shop-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .category-chips-bar::-webkit-scrollbar {
          display: none;
        }

        @media (max-width: 1024px) {
          .shop-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
        }

        @media (max-width: 640px) {
          .shop-grid {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
        }
      `}</style>
    </main>
  )
}
