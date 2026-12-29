import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, ArrowRight, Minus, Plus, ChevronRight, AlertCircle, Loader2 } from 'lucide-react'
import { getProductById } from '../services/productService'
import { availablePageCounts } from '../data/priceSettings'
import { getPagePrice } from '../utils/priceCalculator'
import { useApp } from '../context/AppContext'
import ProductPreview from '../components/ProductPreview'

export default function ProductDetail() {
  const { id } = useParams()
  const { getPagePrice: appGetPagePrice } = useApp()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  // Options states
  const [selectedPageCount, setSelectedPageCount] = useState(80)
  const [selectedCover, setSelectedCover] = useState('default')
  const [quantity, setQuantity] = useState(1)

  // Fetch product from API by ID
  useEffect(() => {
    let isMounted = true
    async function fetchProduct() {
      setLoading(true)
      setErrorMsg('')
      const result = await getProductById(id)
      if (!isMounted) return

      if (result.success && result.data) {
        setProduct(result.data)
      } else {
        setErrorMsg(result.message || 'Notebook not found')
      }
      setLoading(false)
    }

    fetchProduct()
    return () => {
      isMounted = false
    }
  }, [id])

  // Loading state
  if (loading) {
    return (
      <main
        style={{
          backgroundColor: '#FAFAFA',
          minHeight: 'calc(100vh - 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.25rem',
        }}
      >
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <Loader2 size={36} style={{ color: '#2563EB', animation: 'spin 1s linear infinite' }} />
          <p style={{ fontFamily: 'Inter, sans-serif', color: '#6B7280', fontSize: '0.95rem', margin: 0 }}>
            Loading notebook details...
          </p>
          <style>{`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </main>
    )
  }

  // If product ID does not exist, return clean fallback
  if (!product || errorMsg) {
    return (
      <main
        style={{
          backgroundColor: '#FAFAFA',
          minHeight: 'calc(100vh - 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.25rem',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid #E5E7EB',
            padding: '3.5rem 2.5rem',
            maxWidth: '460px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            <AlertCircle size={28} />
          </div>

          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '1.5rem',
              color: '#111827',
              marginBottom: '0.5rem',
            }}
          >
            Notebook Not Found
          </h1>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.95rem',
              color: '#6B7280',
              lineHeight: 1.6,
              marginBottom: '1.75rem',
            }}
          >
            The notebook you&apos;re looking for doesn&apos;t exist or has been moved.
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
              fontSize: '0.925rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '10px',
              textDecoration: 'none',
              transition: 'background-color 0.18s ease',
            }}
          >
            Back to Shop
          </Link>
        </motion.div>
      </main>
    )
  }

  // Calculate pricing dynamically
  const unitPrice = (appGetPagePrice ? appGetPagePrice(selectedPageCount) : getPagePrice(selectedPageCount)) || product.price || 25
  const totalPrice = unitPrice * quantity

  const handleDecreaseQty = () => {
    setQuantity((prev) => Math.max(1, prev - 1))
  }

  const handleIncreaseQty = () => {
    setQuantity((prev) => Math.min(99, prev + 1))
  }

  const productId = product._id || product.id

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2.5rem 1.25rem 5rem',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* ── Breadcrumb Navigation ──────────────────────────────────── */}
        <nav
          aria-label="Breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
            fontFamily: 'Inter, sans-serif',
            color: '#6B7280',
            marginBottom: '2.5rem',
          }}
        >
          <Link
            to="/"
            style={{
              color: '#6B7280',
              textDecoration: 'none',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#2563EB')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#6B7280')}
          >
            Home
          </Link>
          <ChevronRight size={14} color="#9CA3AF" />
          <Link
            to="/shop"
            style={{
              color: '#6B7280',
              textDecoration: 'none',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#2563EB')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#6B7280')}
          >
            Shop
          </Link>
          <ChevronRight size={14} color="#9CA3AF" />
          <span style={{ color: '#111827', fontWeight: 600 }}>{product.name}</span>
        </nav>

        {/* ── Product Two-Column Layout ──────────────────────────────── */}
        <div
          className="product-detail-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '3.5rem',
            alignItems: 'start',
          }}
        >
          {/* LEFT: Large Product Preview */}
          <div>
            <ProductPreview
              type={product.type}
              name={product.name}
              coverType={selectedCover}
            />
          </div>

          {/* RIGHT: Options & Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.75rem',
            }}
          >
            {/* Title & Star Rating */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                <h1
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 800,
                    fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
                    color: '#111827',
                    letterSpacing: '-0.025em',
                    margin: 0,
                  }}
                >
                  {product.name}
                </h1>
              </div>

              {/* Star Rating Badge */}
              {product.rating && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: '#D97706',
                    backgroundColor: '#FEF3C7',
                    padding: '0.3rem 0.75rem',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.15rem' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < Math.floor(product.rating) ? '#D97706' : 'none'}
                        color="#D97706"
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>
                  <span>{product.rating}</span>
                </div>
              )}
            </div>

            {/* Description */}
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '1rem',
                color: '#4B5563',
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              {product.description}
            </p>

            <div style={{ height: '1px', backgroundColor: '#E5E7EB' }} />

            {/* 1. Page Count Selection */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: '#111827',
                  marginBottom: '0.85rem',
                }}
              >
                Select Page Count
              </label>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.75rem',
                }}
              >
                {availablePageCounts.map((count) => {
                  const pPrice = (appGetPagePrice ? appGetPagePrice(count) : getPagePrice(count)) || 25
                  const isSelected = selectedPageCount === count

                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setSelectedPageCount(count)}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #2563EB' : '1px solid #E5E7EB',
                        backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: '0.925rem',
                          color: isSelected ? '#2563EB' : '#111827',
                        }}
                      >
                        {count} Pages
                      </span>
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: isSelected ? '#2563EB' : '#6B7280',
                        }}
                      >
                        ₹{pPrice}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 2. Cover Selection */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: '#111827',
                  marginBottom: '0.85rem',
                }}
              >
                Cover Option
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {[
                  { id: 'default', title: 'Default Cover', subtitle: 'Standard NoteCraft brand design' },
                  { id: 'upload', title: 'Upload My Cover', subtitle: 'Personalize with custom image or text' },
                ].map((opt) => {
                  const isSelected = selectedCover === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedCover(opt.id)}
                      style={{
                        padding: '0.85rem 1.1rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #2563EB' : '1px solid #E5E7EB',
                        backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: isSelected ? '5px solid #2563EB' : '2px solid #9CA3AF',
                          backgroundColor: '#FFFFFF',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            color: isSelected ? '#2563EB' : '#111827',
                          }}
                        >
                          {opt.title}
                        </span>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.8rem',
                            color: '#6B7280',
                          }}
                        >
                          {opt.subtitle}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Cover Upload Notice when "Upload My Cover" is selected */}
              {selectedCover === 'upload' && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    marginTop: '0.75rem',
                    padding: '0.65rem 0.9rem',
                    backgroundColor: '#EFF6FF',
                    borderRadius: '8px',
                    border: '1px solid #BFDBFE',
                    color: '#1D4ED8',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.825rem',
                    fontWeight: 500,
                  }}
                >
                  Custom cover upload will be available in the next step.
                </motion.div>
              )}
            </div>

            {/* 3. Quantity Stepper */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: '#111827',
                  marginBottom: '0.85rem',
                }}
              >
                Quantity
              </label>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '10px',
                  padding: '0.25rem',
                }}
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={handleDecreaseQty}
                  disabled={quantity <= 1}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: quantity <= 1 ? '#F3F4F6' : '#EFF6FF',
                    color: quantity <= 1 ? '#9CA3AF' : '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Minus size={16} />
                </button>

                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: '#111827',
                    minWidth: '44px',
                    textAlign: 'center',
                  }}
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={handleIncreaseQty}
                  disabled={quantity >= 99}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: quantity >= 99 ? '#F3F4F6' : '#EFF6FF',
                    color: quantity >= 99 ? '#9CA3AF' : '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: quantity >= 99 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: '#E5E7EB' }} />

            {/* 4. Total Price & Customize CTA */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.8rem',
                      color: '#6B7280',
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Total Price
                  </span>
                  <span
                    style={{
                      fontSize: '0.825rem',
                      color: '#9CA3AF',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    ₹{unitPrice} × {quantity} {quantity === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.span
                    key={totalPrice}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 800,
                      fontSize: '1.85rem',
                      color: '#2563EB',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    ₹{totalPrice}
                  </motion.span>
                </AnimatePresence>
              </div>

              <Link
                to={`/product/${productId}/customize`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '1rem',
                  padding: '0.9rem 1.5rem',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                  transition: 'background-color 0.18s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
              >
                Customize Notebook
                <ArrowRight size={18} strokeWidth={2.2} />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Grid & Responsive Styles */}
      <style>{`
        @media (max-width: 900px) {
          .product-detail-grid {
            grid-template-columns: 1fr !important;
            gap: 2.5rem !important;
          }
        }
      `}</style>
    </main>
  )
}
