import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ArrowRight, ShoppingBag, Star, Trash2, Loader2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { getProducts } from '../services/productService'
import { availablePageCounts } from '../data/priceSettings'
import { getPagePrice } from '../utils/priceCalculator'

// ─── Notebook Paper Line Pattern Visual (same as ShopProductCard) ─────────────
function NotebookPaperPattern({ type }) {
  const getPatternStyle = () => {
    switch (type) {
      case 'ruled':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 15px, #BFDBFE 16px)',
        }
      case 'unruled':
        return {
          backgroundColor: '#FFFFFF',
          position: 'relative',
        }
      case '2-line':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, #93C5FD 0px, #93C5FD 1px, transparent 1px, transparent 7px, #93C5FD 7px, #93C5FD 8px, transparent 8px, transparent 22px)',
        }
      case '4-line':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, #F87171 0px, #F87171 1px, transparent 1px, transparent 5px, #60A5FA 5px, #60A5FA 6px, transparent 6px, transparent 10px, #60A5FA 10px, #60A5FA 11px, transparent 11px, transparent 15px, #F87171 15px, #F87171 16px, transparent 16px, transparent 26px)',
        }
      case 'graph':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'linear-gradient(to right, #BFDBFE 1px, transparent 1px), linear-gradient(to bottom, #BFDBFE 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }
      case 'dot-grid':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'radial-gradient(circle, #3B82F6 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }
      default:
        return { backgroundColor: '#FFFFFF' }
    }
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '180px',
        backgroundColor: '#F3F4F6',
        borderRadius: '10px 10px 0 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '1.25rem',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        className="card-notebook-preview"
        style={{
          position: 'relative',
          width: '120px',
          height: '148px',
          backgroundColor: '#FFFFFF',
          borderRadius: '4px 8px 8px 4px',
          boxShadow: '0 8px 20px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.05)',
          display: 'flex',
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
        }}
      >
        <div
          style={{
            width: '14px',
            backgroundColor: '#2563EB',
            height: '100%',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: '8px 0',
          }}
        >
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#93C5FD',
              }}
            />
          ))}
        </div>
        <div
          style={{
            flex: 1,
            height: '100%',
            padding: '10px 8px',
            display: 'flex',
            flexDirection: 'column',
            ...getPatternStyle(),
          }}
        >
          {(type === 'unruled' || type === 'ruled') && (
            <div
              style={{
                position: 'absolute',
                left: '26px',
                top: 0,
                bottom: 0,
                width: '1px',
                backgroundColor: '#FCA5A5',
              }}
            />
          )}
          <div style={{ marginTop: 'auto', alignSelf: 'flex-end', opacity: 0.6 }}>
            <span
              style={{
                fontSize: '0.45rem',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                color: '#2563EB',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              NoteCraft
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

const cardFadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -18, scale: 0.95, transition: { duration: 0.3 } },
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useApp()

  const [allProducts, setAllProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)

  // Fetch all products from API on mount
  useEffect(() => {
    let isMounted = true
    async function loadProducts() {
      setLoadingProducts(true)
      const result = await getProducts()
      if (!isMounted) return
      if (result.success) {
        setAllProducts(result.data)
      }
      setLoadingProducts(false)
    }
    loadProducts()
    return () => {
      isMounted = false
    }
  }, [])

  // Map wishlist IDs to full product data from fetched API products
  // Supports matching by MongoDB _id, legacy id, or type string
  const wishlistProducts = useMemo(() => {
    return wishlist
      .map((savedId) =>
        allProducts.find((p) => p._id === savedId || p.id === savedId)
      )
      .filter(Boolean)
  }, [wishlist, allProducts])

  // Starting price
  const startingPrice = useMemo(() => {
    const minPage = availablePageCounts && availablePageCounts.length > 0 ? availablePageCounts[0] : 80
    return getPagePrice(minPage) || 25
  }, [])

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '3.5rem 1.25rem 5rem',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* ── Page Header ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ textAlign: 'center', marginBottom: '3rem' }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.7rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '0.38rem 0.9rem',
              borderRadius: '999px',
              border: '1px solid #FECACA',
              marginBottom: '0.85rem',
            }}
          >
            <Heart size={12} fill="#EF4444" color="#EF4444" />
            SAVED NOTEBOOKS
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
            My Wishlist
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
            {wishlistProducts.length > 0
              ? `You have ${wishlistProducts.length} notebook${wishlistProducts.length !== 1 ? 's' : ''} saved.`
              : 'Save your favorite notebooks here and customize them whenever you\'re ready.'}
          </p>
        </motion.div>

        {/* ── Product Grid or Empty State ──────────────── */}
        <AnimatePresence mode="wait">
          {loadingProducts ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
              <Loader2 size={32} style={{ color: '#2563EB', animation: 'spin 1s linear infinite' }} />
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: '#6B7280', margin: 0 }}>
                Loading wishlist...
              </p>
              <style>{`
                @keyframes spin {
                  from { transform: rotate(0deg); }
                  to { transform: rotate(360deg); }
                }
              `}</style>
            </motion.div>
          ) : wishlistProducts.length > 0 ? (
            <motion.div
              key="grid"
              className="wishlist-grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <AnimatePresence>
                {wishlistProducts.map((product) => {
                  const productId = product._id || product.id
                  return (
                  <motion.div
                    key={productId}
                    variants={cardFadeUp}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                    className="wishlist-card"
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '16px',
                      border: '1px solid #E5E7EB',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative',
                      transition: 'box-shadow 0.3s ease, border-color 0.3s ease, transform 0.3s ease',
                    }}
                  >
                    {/* Visual Area */}
                    <div style={{ position: 'relative' }}>
                      {product.image ? (
                        <div
                          style={{
                            position: 'relative',
                            width: '100%',
                            height: '180px',
                            backgroundColor: '#F3F4F6',
                            borderRadius: '10px 10px 0 0',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        </div>
                      ) : (
                        <NotebookPaperPattern type={product.type} />
                      )}

                      {/* Remove / Heart Button */}
                      <button
                        aria-label="Remove from wishlist"
                        onClick={() => toggleWishlist(productId)}
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E5E7EB',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          zIndex: 10,
                          transition: 'transform 0.18s ease, background-color 0.18s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.1)'
                          e.currentTarget.style.backgroundColor = '#FEF2F2'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)'
                          e.currentTarget.style.backgroundColor = '#FFFFFF'
                        }}
                      >
                        <Heart
                          size={18}
                          fill="#EF4444"
                          color="#EF4444"
                          strokeWidth={0}
                        />
                      </button>
                    </div>

                    {/* Card Content */}
                    <div
                      style={{
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        gap: '0.75rem',
                      }}
                    >
                      {/* Title & Rating */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                        }}
                      >
                        <h3
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 700,
                            fontSize: '1.15rem',
                            color: '#111827',
                            margin: 0,
                          }}
                        >
                          {product.name}
                        </h3>
                        {product.rating && (
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              color: '#D97706',
                              backgroundColor: '#FEF3C7',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '6px',
                              flexShrink: 0,
                            }}
                          >
                            <Star size={12} fill="#D97706" color="#D97706" />
                            {product.rating}
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      <p
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '0.875rem',
                          color: '#6B7280',
                          lineHeight: 1.55,
                          margin: 0,
                          flex: 1,
                        }}
                      >
                        {product.description}
                      </p>

                      {/* Price & Buttons */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid #F3F4F6',
                          marginTop: '0.5rem',
                          gap: '0.5rem',
                        }}
                      >
                        <div>
                          <span
                            style={{
                              display: 'block',
                              fontSize: '0.72rem',
                              color: '#9CA3AF',
                              fontWeight: 500,
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}
                          >
                            From
                          </span>
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontWeight: 700,
                              fontSize: '1.125rem',
                              color: '#2563EB',
                            }}
                          >
                            ₹{startingPrice}
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          {/* Remove button */}
                          <button
                            aria-label="Remove from wishlist"
                            onClick={() => toggleWishlist(productId)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              backgroundColor: '#FEF2F2',
                              color: '#EF4444',
                              fontFamily: 'Inter, sans-serif',
                              fontWeight: 600,
                              fontSize: '0.8rem',
                              padding: '0.5rem 0.85rem',
                              borderRadius: '8px',
                              border: '1px solid #FECACA',
                              cursor: 'pointer',
                              transition: 'background-color 0.18s ease',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>

                          {/* Customize button */}
                          <Link
                            to={`/product/${productId}`}
                            className="wishlist-customize-btn"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              backgroundColor: '#2563EB',
                              color: '#FFFFFF',
                              fontFamily: 'Inter, sans-serif',
                              fontWeight: 600,
                              fontSize: '0.875rem',
                              padding: '0.55rem 1.1rem',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              transition: 'background-color 0.2s ease',
                            }}
                          >
                            Customize
                            <ArrowRight size={14} strokeWidth={2.2} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  )
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* ── Empty State ──────────────────────────── */
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              style={{
                textAlign: 'center',
                padding: '5rem 1.5rem',
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  backgroundColor: '#FEF2F2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem',
                }}
              >
                <Heart size={36} color="#EF4444" strokeWidth={1.5} />
              </div>

              <h3
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1.35rem',
                  color: '#111827',
                  marginBottom: '0.5rem',
                }}
              >
                Your Wishlist is Empty
              </h3>
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.95rem',
                  color: '#6B7280',
                  marginBottom: '2rem',
                  maxWidth: '420px',
                  margin: '0 auto 2rem',
                  lineHeight: 1.6,
                }}
              >
                Save your favorite notebooks here and customize them whenever you're ready.
              </p>
              <Link
                to="/shop"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  padding: '0.75rem 1.6rem',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  transition: 'background-color 0.18s ease, transform 0.18s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1D4ED8'
                  e.currentTarget.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563EB'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <ShoppingBag size={18} />
                Explore Notebooks
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid & Responsive CSS */}
      <style>{`
        .wishlist-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .wishlist-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        .wishlist-card:hover .wishlist-customize-btn {
          background-color: #1D4ED8 !important;
        }

        @media (max-width: 1024px) {
          .wishlist-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
        }

        @media (max-width: 640px) {
          .wishlist-grid {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
        }
      `}</style>
    </main>
  )
}
