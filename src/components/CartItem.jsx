import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Minus, Plus, Trash2, BookOpen, Image as ImageIcon, X, AlertTriangle } from 'lucide-react'
import { getPagePrice } from '../utils/priceCalculator'

// ── Compact notebook cover thumbnail ─────────────────────────────────────────
function NotebookThumb({ coverType, croppedCoverImage, type = 'ruled' }) {
  const isCustom = coverType === 'upload' && croppedCoverImage

  return (
    <div
      style={{
        width: '80px',
        height: '110px',
        borderRadius: '3px 8px 8px 3px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.18)',
        display: 'flex',
        overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.08)',
        flexShrink: 0,
      }}
    >
      {/* Spine */}
      <div
        style={{
          width: '10px',
          backgroundColor: '#1E293B',
          height: '100%',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '6px 0',
        }}
      >
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            style={{
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              backgroundColor: '#94A3B8',
            }}
          />
        ))}
      </div>

      {/* Cover */}
      <div
        style={{
          flex: 1,
          height: '100%',
          backgroundImage: isCustom
            ? `url(${croppedCoverImage})`
            : 'linear-gradient(135deg, #1E3A8A 0%, #1E293B 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {!isCustom && (
          <BookOpen size={18} color="rgba(255,255,255,0.5)" />
        )}
      </div>
    </div>
  )
}

// ── Remove confirmation inline modal ─────────────────────────────────────────
function RemoveConfirm({ onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.15 }}
      style={{
        marginTop: '0.75rem',
        backgroundColor: '#FFF7ED',
        border: '1px solid #FED7AA',
        borderRadius: '10px',
        padding: '0.85rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
        <AlertTriangle size={15} color="#D97706" />
        <span
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.825rem',
            fontWeight: 600,
            color: '#92400E',
          }}
        >
          Remove this notebook from your cart?
        </span>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={onCancel}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '0.35rem 0.85rem',
            borderRadius: '7px',
            border: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
            color: '#374151',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '0.35rem 0.85rem',
            borderRadius: '7px',
            border: 'none',
            backgroundColor: '#EF4444',
            color: '#FFFFFF',
            cursor: 'pointer',
          }}
        >
          Remove
        </button>
      </div>
    </motion.div>
  )
}

// ── Detail row (label: value) — hidden when value is empty ───────────────────
function DetailRow({ label, value }) {
  if (!value) return null
  return (
    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'baseline' }}>
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: '0.775rem',
          color: '#9CA3AF',
          whiteSpace: 'nowrap',
          minWidth: '68px',
        }}
      >
        {label}:
      </span>
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: '0.825rem',
          fontWeight: 500,
          color: '#374151',
          wordBreak: 'break-word',
        }}
      >
        {value}
      </span>
    </div>
  )
}

// ── Main CartItem export ──────────────────────────────────────────────────────
export default function CartItem({ item, onQuantityChange, onRemove }) {
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    id,
    productName,
    notebookType,
    pageCount,
    coverType,
    croppedCoverImage,
    croppedLogoImage,
    nameOnCover,
    collegeName,
    quantity,
    unitPrice,
  } = item

  // Always derive line price from canonical utility
  const lineUnitPrice = unitPrice ?? getPagePrice(pageCount)
  const lineSubtotal = lineUnitPrice * quantity

  const coverLabel =
    coverType === 'upload' && croppedCoverImage ? 'Custom Photo' : 'Default'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12, scale: 0.97 }}
      transition={{ duration: 0.22 }}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid #E5E7EB',
        padding: '1.25rem',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
      }}
    >
      {/* Top row: thumb + details + price */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        {/* Notebook thumbnail */}
        <NotebookThumb
          coverType={coverType}
          croppedCoverImage={croppedCoverImage}
          type={notebookType}
        />

        {/* Middle: details */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <h3
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '0.975rem',
              color: '#111827',
              margin: '0 0 0.15rem 0',
            }}
          >
            {productName}
          </h3>
          <DetailRow label="Pages"   value={pageCount ? `${pageCount} Pages` : null} />
          <DetailRow label="Cover"   value={coverLabel} />
          <DetailRow label="Name"    value={nameOnCover} />
          <DetailRow label="College" value={collegeName} />
          {croppedLogoImage && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
              <img
                src={croppedLogoImage}
                alt="Institution logo"
                style={{
                  width: '24px',
                  height: '24px',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#F9FAFB',
                }}
              />
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.775rem',
                  color: '#7C3AED',
                  fontWeight: 600,
                }}
              >
                Logo uploaded
              </span>
            </div>
          )}
        </div>

        {/* Right: unit price + subtotal */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '0.25rem',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.775rem',
              color: '#9CA3AF',
              whiteSpace: 'nowrap',
            }}
          >
            ₹{lineUnitPrice} × {quantity}
          </span>
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '1.2rem',
              color: '#2563EB',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            ₹{lineSubtotal}
          </span>
        </div>
      </div>

      {/* Bottom row: quantity stepper + remove */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '1rem',
          paddingTop: '0.85rem',
          borderTop: '1px solid #F3F4F6',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        {/* Quantity stepper */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            padding: '0.2rem',
            gap: '0',
          }}
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => onQuantityChange(id, Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: quantity <= 1 ? '#F3F4F6' : '#EFF6FF',
              color: quantity <= 1 ? '#9CA3AF' : '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
            }}
          >
            <Minus size={13} />
          </button>

          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '0.9rem',
              color: '#111827',
              minWidth: '34px',
              textAlign: 'center',
            }}
          >
            {quantity}
          </span>

          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => onQuantityChange(id, Math.min(99, quantity + 1))}
            disabled={quantity >= 99}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: quantity >= 99 ? '#F3F4F6' : '#EFF6FF',
              color: quantity >= 99 ? '#9CA3AF' : '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: quantity >= 99 ? 'not-allowed' : 'pointer',
            }}
          >
            <Plus size={13} />
          </button>
        </div>

        {/* Remove button */}
        <button
          type="button"
          aria-label="Remove item from cart"
          onClick={() => setShowConfirm(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: '#EF4444',
            background: 'none',
            border: '1px solid #FECACA',
            borderRadius: '8px',
            padding: '0.35rem 0.8rem',
            cursor: 'pointer',
            backgroundColor: '#FFF5F5',
            transition: 'background-color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFF5F5')}
        >
          <Trash2 size={13} />
          Remove
        </button>
      </div>

      {/* Inline remove confirmation */}
      <AnimatePresence>
        {showConfirm && (
          <RemoveConfirm
            onConfirm={() => { setShowConfirm(false); onRemove(id) }}
            onCancel={() => setShowConfirm(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
