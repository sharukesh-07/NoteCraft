import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Star, Heart, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { availablePageCounts } from '../data/priceSettings'
import { getPagePrice } from '../utils/priceCalculator'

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
}

export default function ShopProductCard({ product }) {
  const { toggleWishlist, isInWishlist } = useApp()
  const productId = product._id || product.id
  const inWishlist = isInWishlist(productId)

  // Dynamically calculate starting price
  const minPageCount = availablePageCounts && availablePageCounts.length > 0 ? availablePageCounts[0] : 80
  const startingPrice = product.price || getPagePrice(minPageCount) || 25

  return (
    <motion.div
      variants={cardFadeUp}
      whileHover="hover"
      className="shop-card"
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
      {/* Visual Area with Wishlist Button */}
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
          }}
          onMouseLeave={(e) => {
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
              }}
            >
              <Star size={12} fill="#D97706" color="#D97706" />
              {product.rating}
            </div>
          )}
        </div>

        {/* Short Description */}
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
            to={`/product/${productId}`}
            className="shop-customize-btn"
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

      <style>{`
        .shop-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        .shop-card:hover .card-notebook-preview {
          transform: scale(1.05) translateY(-2px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.14) !important;
        }

        .shop-card:hover .shop-customize-btn {
          background-color: #1D4ED8 !important;
        }
      `}</style>
    </motion.div>
  )
}
