import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  Copy,
  MapPin,
  CreditCard,
  Banknote,
  Package,
  ArrowRight,
  BookOpen
} from 'lucide-react'
import { useApp } from '../context/AppContext'

// ── Shared Notebook Thumbnail (Same logic as CartItem) ───────────────────────
function NotebookThumb({ coverType, croppedCoverImage, type = 'ruled' }) {
  const isCustom = coverType === 'upload' && croppedCoverImage

  return (
    <div
      style={{
        width: '50px',
        height: '70px',
        borderRadius: '2px 5px 5px 2px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
        display: 'flex',
        overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.08)',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: '6px',
          backgroundColor: '#1E293B',
          height: '100%',
          flexShrink: 0,
        }}
      />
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
        {!isCustom && <BookOpen size={12} color="rgba(255,255,255,0.5)" />}
      </div>
    </div>
  )
}

// ── Detail Row Helper ────────────────────────────────────────────────────────
function DetailRow({ label, value }) {
  if (!value) return null
  return (
    <div style={{ display: 'flex', gap: '0.25rem', fontSize: '0.75rem' }}>
      <span style={{ color: '#9CA3AF' }}>{label}:</span>
      <span style={{ color: '#374151', fontWeight: 500 }}>{value}</span>
    </div>
  )
}

export default function OrderSuccess() {
  const { lastOrder } = useApp()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Show Toast
  const showToast = (message) => {
    setToastMessage(message)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Handle Copy Order ID
  const handleCopy = () => {
    if (lastOrder?.orderId) {
      navigator.clipboard.writeText(lastOrder.orderId)
      setCopied(true)
      showToast('Order ID copied')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // Error / Fallback State
  if (!lastOrder) {
    return (
      <main
        style={{
          backgroundColor: '#FAFAFA',
          minHeight: 'calc(100vh - 64px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.25rem',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '24px',
            padding: '3rem 2rem',
            boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
            maxWidth: '460px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            border: '1px solid #F3F4F6',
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
              marginBottom: '1.5rem',
            }}
          >
            <Package size={36} color="#EF4444" />
          </div>
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '1.5rem',
              color: '#111827',
              margin: '0 0 0.75rem 0',
              letterSpacing: '-0.02em',
            }}
          >
            Order details unavailable
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.95rem',
              color: '#6B7280',
              margin: '0 0 2rem 0',
              lineHeight: 1.5,
            }}
          >
            We couldn't find the recent order information in your current session.
          </p>
          <Link
            to="/shop"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              textDecoration: 'none',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.95rem',
              padding: '0.85rem 1.75rem',
              borderRadius: '10px',
              boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
              transition: 'background-color 0.2s',
            }}
          >
            Back to Shop
          </Link>
        </div>
      </main>
    )
  }

  const {
    orderId,
    customer,
    address,
    items,
    subtotal,
    deliveryCharge,
    discount,
    grandTotal,
    paymentMethod,
    paymentStatus,
    estimatedDelivery,
  } = lastOrder

  // Reusable Section Card Style
  const cardStyle = {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E5E7EB',
    padding: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
  }
  const sectionTitleStyle = {
    fontFamily: 'Inter, sans-serif',
    fontWeight: 700,
    fontSize: '0.95rem',
    color: '#111827',
    margin: '0 0 1rem 0',
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  }

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2rem 1.25rem 4rem',
      }}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: '80px',
              right: '20px',
              zIndex: 1000,
              backgroundColor: '#10B981',
              color: '#FFFFFF',
              padding: '0.75rem 1.25rem',
              borderRadius: '12px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.9rem',
              maxWidth: '320px',
            }}
          >
            <CheckCircle2 size={18} />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Success Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            marginBottom: '3rem',
            paddingTop: '1rem',
          }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: '#10B981',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem',
              boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
            }}
          >
            <CheckCircle2 size={40} strokeWidth={2.5} />
          </motion.div>
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '2rem',
              color: '#111827',
              margin: '0 0 0.5rem 0',
              letterSpacing: '-0.03em',
            }}
          >
            Order Placed Successfully!
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              margin: '0 0 0.25rem 0',
            }}
          >
            Thank you for shopping with NoteCraft.
          </p>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              margin: 0,
            }}
          >
            Your personalized notebooks are now being prepared.
          </p>
        </motion.div>

        {/* Informational Message based on payment */}
        <div
          style={{
            backgroundColor: paymentMethod === 'online' ? '#ECFDF5' : '#EFF6FF',
            border: `1px solid ${paymentMethod === 'online' ? '#D1FAE5' : '#DBEAFE'}`,
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            marginBottom: '2rem',
            textAlign: 'center',
            color: paymentMethod === 'online' ? '#065F46' : '#1E40AF',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.9rem',
            fontWeight: 500,
          }}
        >
          {paymentMethod === 'online'
            ? 'Your payment has been successfully confirmed.'
            : 'Your order has been received. Please keep the payable amount ready when your order arrives.'}
        </div>

        {/* Order ID Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px dashed #C1C7D0',
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
              Order ID
            </span>
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.25rem', fontWeight: 800, color: '#111827' }}>
              #{orderId}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.45rem 1rem',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
              backgroundColor: copied ? '#F3F4F6' : '#FFFFFF',
              color: '#374151',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            {copied ? <CheckCircle2 size={14} color="#10B981" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Two Column Layout for Order Details */}
        <div className="order-grid">
          
          {/* LEFT COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Order Items */}
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>
                <Package size={16} color="#6B7280" /> ORDER SUMMARY
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {items.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '1rem', borderBottom: index < items.length - 1 ? '1px solid #F3F4F6' : 'none', paddingBottom: index < items.length - 1 ? '1.25rem' : '0' }}>
                    <NotebookThumb
                      coverType={item.coverType}
                      croppedCoverImage={item.croppedCoverImage}
                      type={item.notebookType}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, gap: '0.2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>
                          {item.productName}
                        </span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '0.95rem', color: '#2563EB', whiteSpace: 'nowrap' }}>
                          ₹{item.subtotal}
                        </span>
                      </div>
                      
                      <DetailRow label="Pages" value={item.pageCount ? `${item.pageCount} Pages` : null} />
                      <DetailRow label="Quantity" value={item.quantity} />
                      <div style={{ margin: '0.1rem 0', fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', color: '#9CA3AF' }}>
                        ₹{item.unitPrice} × {item.quantity}
                      </div>

                      <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                        <DetailRow label="Cover" value={item.coverType === 'upload' && item.croppedCoverImage ? 'Custom' : 'Default'} />
                        <DetailRow label="Name" value={item.nameOnCover} />
                        <DetailRow label="College" value={item.collegeName} />
                        <DetailRow label="Logo" value={item.croppedLogoImage ? 'Uploaded' : null} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>
                <MapPin size={16} color="#6B7280" /> DELIVERY ADDRESS
              </h2>
              <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', color: '#374151', lineHeight: 1.6 }}>
                <div style={{ fontWeight: 700, color: '#111827', marginBottom: '0.5rem' }}>{customer.name}</div>
                <div>{customer.phone}</div>
                <div>{customer.email}</div>
                <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #F3F4F6' }}>
                  <div>{address.houseNo}, {address.street}</div>
                  <div>{address.city}</div>
                  <div>{address.district}, {address.state} - {address.pincode}</div>
                  {address.type && <div style={{ marginTop: '0.25rem', fontSize: '0.8rem', color: '#6B7280', display: 'inline-block', padding: '0.15rem 0.5rem', backgroundColor: '#F3F4F6', borderRadius: '4px' }}>{address.type}</div>}
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Price Breakdown */}
            <div style={cardStyle}>
              <h2 style={{ ...sectionTitleStyle, marginBottom: '1.25rem' }}>
                PRICE BREAKDOWN
              </h2>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                  fontSize: '0.9rem',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                  <span>Subtotal</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>₹{subtotal}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                  <span>Delivery</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>₹{deliveryCharge}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                  <span>Discount</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>₹{discount}</span>
                </div>
                <div style={{ height: '1px', backgroundColor: '#E5E7EB', margin: '0.5rem 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.05rem', color: '#111827' }}>
                    Grand Total
                  </span>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: '#2563EB', letterSpacing: '-0.03em' }}>
                    ₹{grandTotal}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>
                {paymentMethod === 'online' ? <CreditCard size={16} color="#6B7280" /> : <Banknote size={16} color="#6B7280" />}
                PAYMENT DETAILS
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Payment Method:</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{paymentMethod === 'online' ? 'Razorpay' : 'Cash on Delivery'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Payment Status:</span>
                  <span style={{ 
                    fontWeight: 700, 
                    color: paymentStatus === 'Paid' ? '#10B981' : '#D97706',
                    backgroundColor: paymentStatus === 'Paid' ? '#D1FAE5' : '#FEF3C7',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    letterSpacing: '0.03em',
                    textTransform: 'uppercase'
                  }}>
                    {paymentStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Estimated Delivery */}
            <div style={{ ...cardStyle, backgroundColor: '#F8FAFC', border: '1px dashed #CBD5E1' }}>
              <h2 style={{ ...sectionTitleStyle, color: '#475569', marginBottom: '0.5rem' }}>
                ESTIMATED DELIVERY
              </h2>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                {estimatedDelivery}
              </span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => navigate(`/orders/${orderId}`)}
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
                  padding: '0.9rem',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                  transition: 'background-color 0.2s',
                  width: '100%',
                }}
              >
                Track Order
                <ArrowRight size={18} />
              </button>

              <Link
                to="/my-orders"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#EFF6FF',
                  color: '#2563EB',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  border: '1px solid #BFDBFE',
                  textDecoration: 'none',
                  width: '100%',
                  boxSizing: 'border-box',
                  transition: 'background-color 0.2s',
                }}
              >
                View My Orders
              </Link>
              
              <Link
                to="/shop"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#FFFFFF',
                  color: '#374151',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  border: '1px solid #D1D5DB',
                  textDecoration: 'none',
                  transition: 'background-color 0.2s',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F9FAFB')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
              >
                Continue Shopping
              </Link>
            </div>
            
          </div>

        </div>
      </div>

      <style>{`
        .order-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 2rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .order-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }
      `}</style>
    </main>
  )
}
