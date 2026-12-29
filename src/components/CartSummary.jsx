import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ShoppingCart } from 'lucide-react'
import { calculateCartSubtotal } from '../utils/priceCalculator'

export default function CartSummary({ items }) {
  const navigate = useNavigate()
  
  // Calculate pricing using centralized logic
  const subtotal = calculateCartSubtotal(items)
  
  // As per requirements: Delivery = ₹0, Discount = ₹0 (for now)
  const delivery = 0
  const discount = 0
  
  const grandTotal = subtotal + delivery - discount

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid #E5E7EB',
        padding: '1.5rem',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0',
        position: 'sticky',
        top: '84px',
      }}
    >
      <h2
        style={{
          fontFamily: 'Inter, sans-serif',
          fontWeight: 700,
          fontSize: '1.05rem',
          color: '#111827',
          margin: '0 0 1.25rem 0',
          letterSpacing: '-0.01em',
        }}
      >
        CART SUMMARY
      </h2>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          fontSize: '0.9rem',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {/* Subtotal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
          <span>Subtotal</span>
          <span style={{ fontWeight: 600, color: '#111827' }}>₹{subtotal}</span>
        </div>

        {/* Delivery */}
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
          <span>Delivery</span>
          <span style={{ fontWeight: 600, color: '#111827' }}>₹{delivery}</span>
        </div>

        {/* Discount */}
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
          <span>Discount</span>
          <span style={{ fontWeight: 600, color: '#111827' }}>₹{discount}</span>
        </div>

        {/* Divider */}
        <div
          style={{
            height: '1px',
            background: 'linear-gradient(90deg, #E5E7EB 0%, #F3F4F6 100%)',
            margin: '0.25rem 0',
          }}
        />

        {/* Grand Total */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.25rem 0',
          }}
        >
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '1.05rem',
              color: '#111827',
            }}
          >
            Grand Total
          </span>
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '1.75rem',
              color: '#2563EB',
              letterSpacing: '-0.03em',
            }}
          >
            ₹{grandTotal}
          </span>
        </div>
      </div>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: '0.75rem',
          color: '#9CA3AF',
          margin: '0.25rem 0 1.25rem 0',
        }}
      >
        Taxes included. Delivery calculated at checkout.
      </p>

      {/* Checkout Button */}
      <button
        type="button"
        onClick={() => navigate('/checkout')}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          backgroundColor: '#2563EB',
          color: '#FFFFFF',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 700,
          fontSize: '1rem',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
          transition: 'background-color 0.2s ease, transform 0.1s ease',
          width: '100%',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
        onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.98)')}
        onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        Proceed to Checkout
        <ArrowRight size={18} />
      </button>

      {/* Security note */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.4rem',
          marginTop: '1rem',
          color: '#6B7280',
        }}
      >
        <ShoppingCart size={14} />
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem' }}>
          Secure Checkout Process
        </span>
      </div>
    </div>
  )
}
