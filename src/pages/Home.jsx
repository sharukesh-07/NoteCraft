import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, BookOpen, Star, Heart, Palette, ShoppingCart, Loader2 } from 'lucide-react'
import { getProducts } from '../services/productService'
import { availablePageCounts } from '../data/priceSettings'
import { getPagePrice } from '../utils/priceCalculator'
import { useApp } from '../context/AppContext'
import WhyChooseUs from '../components/WhyChooseUs'
import Testimonials from '../components/Testimonials'
import FinalCTA from '../components/FinalCTA'

// ─── Animation Variants ──────────────────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const fadeUp = {
  hidden:  { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const fadeFromRight = {
  hidden:  { opacity: 0, x: 44 },
  visible: { opacity: 1, x: 0,  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.15 } },
}

const TRUST_ITEMS = ['Custom Covers', 'Premium Paper', 'Made For You']

// ─── CSS Notebook Mockup (Hero) ───────────────────────────────────────────────
function NotebookMockup() {
  return (
    <div
      style={{
        perspective: '1100px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 2.5rem 3rem',
        position: 'relative',
      }}
    >
      {/* Ambient glow behind notebook */}
      <div
        style={{
          position: 'absolute',
          top: '50%', left: '55%',
          transform: 'translate(-50%, -50%)',
          width: '280px', height: '280px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* 3D notebook container */}
      <div
        style={{
          position: 'relative',
          width: '248px',
          height: '344px',
          transform: 'rotateY(-16deg) rotateX(4deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Stacked page layers — visible as book edges */}
        {[...Array(7)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top:   `${i * 0.6}px`,
              left:  `${(6 - i) * 1.8}px`,
              width:  '246px',
              height: `${344 - i * 1.2}px`,
              backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF6FF',
              borderRadius: '2px 7px 7px 2px',
              zIndex: i,
            }}
          />
        ))}

        {/* Main cover */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0,
            width: '248px', height: '344px',
            backgroundColor: '#1E3A8A',
            borderRadius: '5px 11px 11px 5px',
            zIndex: 10,
            overflow: 'hidden',
            boxShadow:
              '8px 14px 40px rgba(30,58,138,0.45), 2px 4px 10px rgba(0,0,0,0.18)',
          }}
        >
          {/* Subtle ruled lines on cover */}
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                bottom: `${2.2 + i * 0.95}rem`,
                left: '1.4rem', right: '1.4rem',
                height: '1px',
                backgroundColor: 'rgba(255,255,255,0.055)',
              }}
            />
          ))}

          {/* Top accent bar */}
          <div
            style={{
              position: 'absolute',
              top: '1.1rem', left: '1.4rem', right: '1.4rem',
              height: '2.5px',
              backgroundColor: 'rgba(96,165,250,0.45)',
              borderRadius: '1px',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '1.6rem', left: '1.4rem', right: '1.4rem',
              height: '1px',
              backgroundColor: 'rgba(96,165,250,0.18)',
              borderRadius: '1px',
            }}
          />

          {/* Centre branding */}
          <div
            style={{
              position: 'absolute',
              top: '50%', left: '50%',
              transform: 'translate(-50%, -58%)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '54px', height: '54px',
                borderRadius: '13px',
                backgroundColor: 'rgba(96,165,250,0.14)',
                border: '1px solid rgba(147,197,253,0.28)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 0.9rem',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
              }}
            >
              <BookOpen size={26} color="rgba(147,197,253,0.92)" strokeWidth={1.7} />
            </div>
            <div
              style={{
                color: 'rgba(255,255,255,0.96)',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700, fontSize: '1.08rem',
                letterSpacing: '-0.01em',
              }}
            >
              NoteCraft
            </div>
            <div
              style={{
                color: 'rgba(147,197,253,0.65)',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 400, fontSize: '0.58rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                marginTop: '0.3rem',
              }}
            >
              Premium Stationery
            </div>
          </div>

          {/* Left spine gradient */}
          <div
            style={{
              position: 'absolute',
              left: 0, top: 0, bottom: 0, width: '18px',
              background: 'linear-gradient(to right, rgba(0,0,0,0.38), transparent)',
            }}
          />
          {/* Right edge highlight */}
          <div
            style={{
              position: 'absolute',
              right: 0, top: 0, bottom: 0, width: '4px',
              background: 'linear-gradient(to left, rgba(255,255,255,0.06), transparent)',
            }}
          />
        </div>

        {/* Spiral binding rings */}
        <div
          style={{
            position: 'absolute',
            left: '-10px', top: '22px', bottom: '22px',
            width: '20px',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'space-around', alignItems: 'center',
            zIndex: 20,
          }}
        >
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              style={{
                width: '16px', height: '16px',
                borderRadius: '50%',
                border: '2.5px solid #94A3B8',
                backgroundColor: '#E2E8F0',
                boxShadow:
                  '0 1px 3px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.65)',
                flexShrink: 0,
              }}
            />
          ))}
        </div>

        {/* Ground shadow */}
        <div
          style={{
            position: 'absolute',
            bottom: '-28px', left: '8%', right: '-4%',
            height: '28px',
            background:
              'radial-gradient(ellipse at center, rgba(30,58,138,0.28) 0%, transparent 72%)',
            filter: 'blur(12px)',
            zIndex: 0,
          }}
        />
      </div>
    </div>
  )
}

// ─── Hero Section ────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      className="hero-section"
      style={{
        backgroundColor: '#FAFAFA',
        backgroundImage:
          'radial-gradient(circle, #CBD5E1 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        padding: '5.5rem 1.25rem 5rem',
        overflow: 'hidden',
      }}
    >
      <div className="hero-grid">
        {/* ── Left: Text Content ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
          }}
        >
          {/* Badge */}
          <motion.div variants={fadeUp}>
            <span
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600, fontSize: '0.7rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                padding: '0.38rem 0.9rem',
                borderRadius: '999px',
                border: '1px solid #BFDBFE',
              }}
            >
              <span
                style={{
                  width: '6px', height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#2563EB',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              Personalized Notebooks
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={fadeUp}
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(2.1rem, 4.2vw, 3.25rem)',
              lineHeight: 1.13,
              color: '#111827',
              letterSpacing: '-0.03em',
              margin: 0,
            }}
          >
            Design Your Own
            <br />
            <span style={{ color: '#2563EB' }}>Notebook</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={fadeUp}
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1.05rem',
              lineHeight: 1.72,
              color: '#6B7280',
              maxWidth: '440px',
              margin: 0,
            }}
          >
            Choose your notebook style, customize the cover, and create a
            notebook that's uniquely yours.
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={fadeUp}
            style={{
              display: 'flex',
              gap: '0.85rem',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            {/* Primary */}
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/shop"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  backgroundColor: '#2563EB', color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif', fontWeight: 600,
                  fontSize: '0.93rem',
                  padding: '0.8rem 1.55rem',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  boxShadow: '0 4px 16px rgba(37,99,235,0.32)',
                  transition: 'background-color 0.18s',
                  border: 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={e =>
                  (e.currentTarget.style.backgroundColor = '#1D4ED8')
                }
                onMouseLeave={e =>
                  (e.currentTarget.style.backgroundColor = '#2563EB')
                }
              >
                Customize Your Notebook
                <ArrowRight size={16} strokeWidth={2.2} />
              </Link>
            </motion.div>

            {/* Secondary */}
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/shop"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  backgroundColor: '#FFFFFF', color: '#374151',
                  fontFamily: 'Inter, sans-serif', fontWeight: 600,
                  fontSize: '0.93rem',
                  padding: '0.8rem 1.55rem',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  border: '1.5px solid #E5E7EB',
                  transition: 'border-color 0.18s, color 0.18s',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = '#2563EB'
                  e.currentTarget.style.color = '#2563EB'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = '#E5E7EB'
                  e.currentTarget.style.color = '#374151'
                }}
              >
                Explore Notebooks
              </Link>
            </motion.div>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            variants={fadeUp}
            style={{
              display: 'flex',
              gap: '1.4rem',
              flexWrap: 'wrap',
              paddingTop: '0.25rem',
            }}
          >
            {TRUST_ITEMS.map(item => (
              <span
                key={item}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.38rem',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 500, fontSize: '0.82rem',
                  color: '#6B7280',
                }}
              >
                <Check size={14} color="#16A34A" strokeWidth={2.8} />
                {item}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* ── Right: Notebook Visual ── */}
        <motion.div
          variants={fadeFromRight}
          initial="hidden"
          animate="visible"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <NotebookMockup />
          </motion.div>
        </motion.div>
      </div>

      {/* ── Responsive grid styles ── */}
      <style>{`
        .hero-grid {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem;
          align-items: center;
          min-height: 500px;
        }

        @media (max-width: 900px) {
          .hero-grid {
            gap: 2rem;
          }
          .hero-section {
            padding: 4rem 1.25rem 4rem !important;
          }
        }

        @media (max-width: 700px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            min-height: auto !important;
            gap: 2.5rem;
          }
          .hero-section {
            padding: 3rem 1.1rem 3rem !important;
          }
        }
      `}</style>
    </section>
  )
}

// ─── Notebook Paper Line Pattern Visual ──────────────────────────────────────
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
      {/* Background shadow glow */}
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

      {/* Mini Notebook Card Visual */}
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
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          border: '1px solid #E5E7EB',
        }}
      >
        {/* Notebook Spine */}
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

        {/* Paper Sheet View */}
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
          {/* Red margin line for Unruled & Ruled */}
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

          {/* Sample brand watermarks/text lines */}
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

// ─── Notebook Categories Section ─────────────────────────────────────────────
function CategoriesSection() {
  const [productsList, setProductsList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    async function loadProducts() {
      setLoading(true)
      const res = await getProducts()
      if (!isMounted) return
      if (res.success) {
        setProductsList(res.data)
      }
      setLoading(false)
    }
    loadProducts()
    return () => {
      isMounted = false
    }
  }, [])

  // Dynamically calculate starting price from centralized priceSettings / priceCalculator
  const minPageCount = availablePageCounts && availablePageCounts.length > 0 ? availablePageCounts[0] : 80
  const startingPrice = getPagePrice(minPageCount) || 25

  return (
    <section
      style={{
        backgroundColor: '#FAFAFA',
        padding: '5rem 1.25rem 6rem',
        borderTop: '1px solid #F3F4F6',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            textAlign: 'center',
            marginBottom: '3.5rem',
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

          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)',
              color: '#111827',
              letterSpacing: '-0.025em',
              margin: '0 0 0.75rem 0',
            }}
          >
            Choose Your Notebook
          </h2>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              maxWidth: '520px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Pick the perfect page style for your notes, ideas, and everyday writing.
          </p>
        </motion.div>

        {/* Product Cards Grid */}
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
            <Loader2 size={32} style={{ color: '#2563EB', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: '#6B7280', margin: 0 }}>
              Loading notebooks...
            </p>
          </div>
        ) : (
          <motion.div
            className="categories-grid"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {productsList.map((product) => {
              const productId = product._id || product.id
              return (
                <motion.div
                  key={productId}
                  variants={fadeUp}
                  whileHover="hover"
                  className="category-card"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'box-shadow 0.3s ease, border-color 0.3s ease, transform 0.3s ease',
                  }}
                >
                  {/* Notebook Visual */}
                  <NotebookPaperPattern type={product.type} />

                  {/* Card Body */}
                  <div
                    style={{
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                      gap: '0.75rem',
                    }}
                  >
                    {/* Header row: Title + Rating */}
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

                    {/* Price & Action */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '0.75rem',
                        borderTop: '1px solid #F3F4F6',
                        marginTop: '0.5rem',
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
                          Starting from
                        </span>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 700,
                            fontSize: '1.125rem',
                            color: '#2563EB',
                          }}
                        >
                          ₹{product.price || startingPrice}
                        </span>
                      </div>

                      <Link
                        to={`/product/${productId}`}
                        className="customize-btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          padding: '0.55rem 1rem',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        Customize
                        <ArrowRight size={14} strokeWidth={2.2} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>

      {/* Grid & Card Hover CSS */}
      <style>{`
        .categories-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .category-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        .category-card:hover .card-notebook-preview {
          transform: scale(1.05) translateY(-2px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.14) !important;
        }

        .category-card:hover .customize-btn {
          background-color: #2563EB !important;
          color: #FFFFFF !important;
        }

        @media (max-width: 1024px) {
          .categories-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
        }

        @media (max-width: 640px) {
          .categories-grid {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
        }
      `}</style>
    </section>
  )
}

// ─── Featured Products Section ───────────────────────────────────────────────
function FeaturedProductsSection() {
  const { toggleWishlist, isInWishlist } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await getProducts()
        if (res.success) {
          setProducts(res.data)
        }
      } catch (err) {
        console.error('Failed to load products', err)
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [])

  // Filter products where featured === true
  const featuredProducts = products.filter(p => p.featured === true)

  // Dynamically derive starting price from priceSettings/priceCalculator
  const minPageCount = availablePageCounts && availablePageCounts.length > 0 ? availablePageCounts[0] : 80
  const startingPrice = getPagePrice(minPageCount) || 25

  return (
    <section
      style={{
        backgroundColor: '#FFFFFF',
        padding: '5.5rem 1.25rem 6rem',
        borderTop: '1px solid #E5E7EB',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            textAlign: 'center',
            marginBottom: '3.5rem',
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
            FEATURED COLLECTION
          </span>

          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)',
              color: '#111827',
              letterSpacing: '-0.025em',
              margin: '0 0 0.75rem 0',
            }}
          >
            Popular Notebooks
          </h2>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              maxWidth: '520px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Discover our most-loved notebooks, designed for every kind of writing.
          </p>
        </motion.div>

        {/* Featured Products Grid */}
        <motion.div
          className="featured-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          {featuredProducts.map(product => {
            const inWishlist = isInWishlist(product.id)

            return (
              <motion.div
                key={product.id}
                variants={fadeUp}
                whileHover="hover"
                className="featured-card"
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
                {/* Visual Area with Wishlist Heart Button */}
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

                  {/* Wishlist Heart Button */}
                  <button
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    onClick={() => toggleWishlist(product.id)}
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
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'scale(1.1)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'scale(1)'
                    }}
                  >
                    <Heart
                      size={18}
                      fill={inWishlist ? '#EF4444' : 'none'}
                      color={inWishlist ? '#EF4444' : '#6B7280'}
                      strokeWidth={inWishlist ? 0 : 2}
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
                  {/* Title & Star Rating */}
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

                  {/* Price & Customize Button */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid #F3F4F6',
                      marginTop: '0.5rem',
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

                    <Link
                      to={`/product/${product.id}`}
                      className="featured-customize-btn"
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
                        transition: 'background-color 0.2s ease, transform 0.2s ease',
                      }}
                    >
                      Customize
                      <ArrowRight size={14} strokeWidth={2.2} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Section Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{
            textAlign: 'center',
            marginTop: '3.5rem',
          }}
        >
          <Link
            to="/shop"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#2563EB',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.95rem',
              textDecoration: 'none',
              padding: '0.65rem 1.4rem',
              borderRadius: '999px',
              border: '1.5px solid #BFDBFE',
              backgroundColor: '#EFF6FF',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#2563EB'
              e.currentTarget.style.color = '#FFFFFF'
              e.currentTarget.style.borderColor = '#2563EB'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#EFF6FF'
              e.currentTarget.style.color = '#2563EB'
              e.currentTarget.style.borderColor = '#BFDBFE'
            }}
          >
            View All Notebooks
            <ArrowRight size={16} strokeWidth={2.2} />
          </Link>
        </motion.div>
      </div>

      {/* Grid & Card Hover CSS */}
      <style>{`
        .featured-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .featured-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        .featured-card:hover .card-notebook-preview {
          transform: scale(1.05) translateY(-2px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.14) !important;
        }

        .featured-card:hover .featured-customize-btn {
          background-color: #1D4ED8 !important;
        }

        @media (max-width: 1024px) {
          .featured-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
          }
        }

        @media (max-width: 640px) {
          .featured-grid {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
        }
      `}</style>
    </section>
  )
}

// ─── How It Works Section ───────────────────────────────────────────────────
function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      title: 'Choose Your Notebook',
      description:
        'Pick your preferred notebook style, from ruled and unruled to graph and dot grid.',
      icon: BookOpen,
    },
    {
      number: '02',
      title: 'Customize It',
      description:
        'Choose your page count, upload your own cover, and add your name to make it personal.',
      icon: Palette,
    },
    {
      number: '03',
      title: 'Place Your Order',
      description:
        'Review your design, add it to your cart, and place your order securely.',
      icon: ShoppingCart,
    },
  ]

  return (
    <section
      style={{
        backgroundColor: '#FAFAFA',
        padding: '5.5rem 1.25rem 6rem',
        borderTop: '1px solid #E5E7EB',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            textAlign: 'center',
            marginBottom: '4rem',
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
            HOW IT WORKS
          </span>

          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)',
              color: '#111827',
              letterSpacing: '-0.025em',
              margin: '0 0 0.75rem 0',
            }}
          >
            Create Your Perfect Notebook
          </h2>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              maxWidth: '520px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Design your notebook in three simple steps.
          </p>
        </motion.div>

        {/* Steps Grid Container */}
        <motion.div
          className="steps-container"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2rem',
          }}
        >
          {steps.map(step => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.number}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="step-card"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  padding: '2.25rem 1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  position: 'relative',
                  zIndex: 2,
                  transition: 'box-shadow 0.3s ease, border-color 0.3s ease',
                }}
              >
                {/* Header row with Number and Soft Blue Icon */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Icon Box */}
                  <div
                    className="step-icon-box"
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '14px',
                      backgroundColor: '#EFF6FF',
                      color: '#2563EB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid #BFDBFE',
                      transition: 'transform 0.25s ease, background-color 0.25s ease, color 0.25s ease',
                    }}
                  >
                    <Icon size={24} strokeWidth={2} />
                  </div>

                  {/* Number Label */}
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 800,
                      fontSize: '2rem',
                      color: '#E2E8F0',
                      letterSpacing: '-0.03em',
                      lineHeight: 1,
                    }}
                  >
                    {step.number}
                  </span>
                </div>

                {/* Title & Description */}
                <div>
                  <h3
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '1.2rem',
                      color: '#111827',
                      margin: '0 0 0.5rem 0',
                    }}
                  >
                    {step.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.925rem',
                      color: '#6B7280',
                      lineHeight: 1.6,
                      margin: 0,
                    }}
                  >
                    {step.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>

      {/* Grid & Responsive Styles */}
      <style>{`
        .step-card:hover {
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        .step-card:hover .step-icon-box {
          transform: scale(1.08);
          background-color: #2563EB !important;
          color: #FFFFFF !important;
        }

        @media (max-width: 900px) {
          .steps-container {
            grid-template-columns: 1fr !important;
            gap: 1.5rem !important;
          }
        }
      `}</style>
    </section>
  )
}

// ─── Page Export ─────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <main>
      <HeroSection />
      <CategoriesSection />
      <FeaturedProductsSection />
      <HowItWorksSection />
      <WhyChooseUs />
      <Testimonials />
      <FinalCTA />
    </main>
  )
}
