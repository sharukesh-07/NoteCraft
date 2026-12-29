import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  Copy,
  MapPin,
  CreditCard,
  Banknote,
  Package,
  ArrowRight,
  BookOpen,
  LifeBuoy,
  XCircle,
  Clock,
  ArrowLeft
} from 'lucide-react'
import { getOrderById } from '../services/orderService'

// ── Shared Notebook Thumbnail ────────────────────────────────────────────────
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

// ── Dynamic Order Status Flow Configuration ──────────────────────────────────
const TRACKING_STEPS = [
  { status: 'PENDING', label: 'Order Placed', desc: 'Your order has been placed and is pending confirmation.' },
  { status: 'CONFIRMED', label: 'Confirmed', desc: 'Order confirmed and scheduled for printing.' },
  { status: 'PROCESSING', label: 'Processing', desc: 'Your custom notebook is being printed and bound.' },
  { status: 'SHIPPED', label: 'Shipped', desc: 'Your order is packed and on its way to you.' },
  { status: 'DELIVERED', label: 'Delivered', desc: 'Package delivered to your shipping address.' },
]

export default function OrderTracking() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    async function fetchOrder() {
      if (!orderId) return
      setLoading(true)
      setError('')
      const res = await getOrderById(orderId)
      if (res.success && res.data) {
        setOrder(res.data)
      } else {
        setError(res.message || 'Order not found')
      }
      setLoading(false)
    }
    fetchOrder()
  }, [orderId])

  const showToast = (message) => {
    setToastMessage(message)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const handleCopy = () => {
    const textToCopy = order?.orderNumber || orderId
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      showToast('Order ID copied')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatDate = (isoString) => {
    if (!isoString) return ''
    const date = new Date(isoString)
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  // Calculate current step index for visual tracker based on MongoDB order.status
  const currentStatus = order?.status?.toUpperCase() || 'PENDING'
  const isCancelled = currentStatus === 'CANCELLED'

  let currentStepIndex = 0
  if (currentStatus === 'CONFIRMED') currentStepIndex = 1
  else if (currentStatus === 'PROCESSING') currentStepIndex = 2
  else if (currentStatus === 'SHIPPED') currentStepIndex = 3
  else if (currentStatus === 'DELIVERED') currentStepIndex = 4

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

  if (loading) {
    return (
      <main style={{ backgroundColor: '#FAFAFA', minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'Inter, sans-serif', color: '#6B7280' }}>
          <span style={{ width: '20px', height: '20px', border: '2px solid #2563EB', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Fetching order details...
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    )
  }

  if (error || !order) {
    return (
      <main style={{ backgroundColor: '#FAFAFA', minHeight: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.25rem', textAlign: 'center' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '24px', padding: '3rem 2rem', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', maxWidth: '460px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid #F3F4F6' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <Package size={36} color="#EF4444" />
          </div>
          <h1 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#111827', margin: '0 0 0.75rem 0', letterSpacing: '-0.02em' }}>
            Order Not Found
          </h1>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: '#6B7280', margin: '0 0 2rem 0', lineHeight: 1.5 }}>
            {error || 'Please check your Order ID and try again.'}
          </p>
          <button
            onClick={() => navigate('/my-orders')}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563EB', color: '#FFFFFF', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '0.95rem', padding: '0.85rem 1.75rem', borderRadius: '10px', border: 'none', cursor: 'pointer', boxShadow: '0 4px 14px rgba(37,99,235,0.3)' }}
          >
            Go to My Orders
          </button>
        </div>
      </main>
    )
  }

  const {
    orderNumber,
    customer,
    shippingAddress,
    items = [],
    subtotal = 0,
    shippingCharge = 0,
    totalAmount = 0,
    paymentMethod = 'COD',
    paymentStatus = 'PENDING',
    createdAt,
  } = order

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2rem 1.25rem 4rem',
      }}
    >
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

      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Navigation back */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/my-orders"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.9rem',
              color: '#6B7280',
              textDecoration: 'none',
              marginBottom: '1rem',
            }}
          >
            <ArrowLeft size={16} /> Back to My Orders
          </Link>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '2rem', color: '#111827', margin: '0 0 0.5rem 0', letterSpacing: '-0.03em' }}>
                Order Details & Tracking
              </h1>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '1rem', color: '#6B7280', margin: 0 }}>
                Placed on {formatDate(createdAt)}
              </p>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px dashed #C1C7D0',
                padding: '0.75rem 1.25rem',
                gap: '1rem',
              }}
            >
              <div>
                <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Number</span>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.05rem', fontWeight: 800, color: '#111827' }}>#{orderNumber}</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  backgroundColor: copied ? '#F3F4F6' : '#FFFFFF',
                  color: '#374151',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
              >
                {copied ? <CheckCircle2 size={13} color="#10B981" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Current Status Banner */}
        <div
          style={{
            backgroundColor: isCancelled ? '#FEF2F2' : '#EFF6FF',
            border: `1px solid ${isCancelled ? '#FECACA' : '#DBEAFE'}`,
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            marginBottom: '2.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <span
              style={{
                display: 'inline-block',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: isCancelled ? '#DC2626' : '#2563EB',
                boxShadow: isCancelled ? 'none' : '0 0 0 4px rgba(37,99,235,0.2)',
              }}
            />
            <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.85rem', color: isCancelled ? '#991B1B' : '#1E40AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Current Status: {currentStatus}
            </span>
          </div>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '1rem', color: isCancelled ? '#7F1D1D' : '#1E3A8A', margin: 0, fontWeight: 500, paddingLeft: '1.3rem' }}>
            {isCancelled
              ? 'This order has been cancelled.'
              : TRACKING_STEPS[currentStepIndex]?.desc || 'Your order is being processed.'}
          </p>
        </div>

        <div className="tracking-grid">
          {/* LEFT COLUMN: Visual Progress Tracker & Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Visual Order Tracker */}
            <div style={cardStyle}>
              <h2 style={{ ...sectionTitleStyle, marginBottom: '1.5rem' }}>
                Order Progress Tracker
              </h2>

              {isCancelled ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', backgroundColor: '#FEF2F2', borderRadius: '12px', color: '#991B1B', fontFamily: 'Inter, sans-serif', fontWeight: 600 }}>
                  <XCircle size={24} /> This order was cancelled.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {TRACKING_STEPS.map((step, index) => {
                    const isCompleted = index < currentStepIndex
                    const isCurrent = index === currentStepIndex
                    const isUpcoming = index > currentStepIndex
                    const isLast = index === TRACKING_STEPS.length - 1

                    return (
                      <div key={step.status} style={{ display: 'flex', gap: '1rem' }}>
                        {/* Circle & connecting line */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: isCompleted ? '#10B981' : isCurrent ? '#2563EB' : '#F3F4F6',
                              border: isUpcoming ? '2px solid #E5E7EB' : 'none',
                              color: '#FFFFFF',
                              zIndex: 2,
                              boxShadow: isCurrent ? '0 0 0 4px rgba(37,99,235,0.15)' : 'none',
                            }}
                          >
                            {isCompleted && <CheckCircle2 size={15} strokeWidth={3} />}
                            {isCurrent && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FFFFFF' }} />}
                          </div>

                          {!isLast && (
                            <div
                              style={{
                                width: '2px',
                                height: '44px',
                                backgroundColor: isCompleted ? '#10B981' : '#E5E7EB',
                                margin: '4px 0',
                              }}
                            />
                          )}
                        </div>

                        {/* Step Description */}
                        <div style={{ paddingTop: '0.15rem', paddingBottom: isLast ? 0 : '2rem' }}>
                          <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: isCurrent ? 700 : 600, fontSize: '0.95rem', color: isUpcoming ? '#9CA3AF' : '#111827' }}>
                            {step.label}
                          </div>
                          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: isCurrent ? '#2563EB' : '#6B7280', marginTop: '0.15rem' }}>
                            {step.desc}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Order Items List */}
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>
                <Package size={16} color="#6B7280" /> ORDER ITEMS
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {items.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '1rem', borderBottom: index < items.length - 1 ? '1px solid #F3F4F6' : 'none', paddingBottom: index < items.length - 1 ? '1.25rem' : '0' }}>
                    <NotebookThumb
                      coverType={item.customization?.coverType}
                      croppedCoverImage={item.customization?.croppedCoverImage}
                      type={item.productType}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, gap: '0.2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>
                          {item.productName}
                        </span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '0.95rem', color: '#2563EB', whiteSpace: 'nowrap' }}>
                          ₹{item.totalPrice}
                        </span>
                      </div>

                      <DetailRow label="Pages" value={item.pages ? `${item.pages} Pages` : null} />
                      <DetailRow label="Quantity" value={item.quantity} />
                      <div style={{ margin: '0.1rem 0', fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', color: '#9CA3AF' }}>
                        ₹{item.unitPrice} × {item.quantity}
                      </div>

                      <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                        <DetailRow label="Cover" value={item.customization?.coverType === 'upload' && item.customization?.croppedCoverImage ? 'Custom' : 'Default'} />
                        <DetailRow label="Name" value={item.customization?.nameOnCover || item.customization?.customerName} />
                        <DetailRow label="College" value={item.customization?.collegeName} />
                        <DetailRow label="Logo" value={item.customization?.croppedLogoImage ? 'Uploaded' : null} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Customer & Payment Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Delivery Address */}
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>
                <MapPin size={16} color="#6B7280" /> SHIPPING ADDRESS
              </h2>
              <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', color: '#374151', lineHeight: 1.6 }}>
                <div style={{ fontWeight: 700, color: '#111827', marginBottom: '0.4rem' }}>{customer?.name}</div>
                <div>📞 {customer?.phone}</div>
                {customer?.email && <div>✉️ {customer?.email}</div>}
                <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #F3F4F6' }}>
                  <div>{shippingAddress?.addressLine1}</div>
                  {shippingAddress?.addressLine2 && <div>{shippingAddress.addressLine2}</div>}
                  <div>{shippingAddress?.city}, {shippingAddress?.state} - {shippingAddress?.pincode}</div>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}>
                {paymentMethod === 'ONLINE' ? <CreditCard size={16} color="#6B7280" /> : <Banknote size={16} color="#6B7280" />}
                PAYMENT SUMMARY
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6B7280' }}>Payment Method:</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{paymentMethod === 'ONLINE' ? 'Online Payment' : 'Cash on Delivery'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6B7280' }}>Payment Status:</span>
                  <span
                    style={{
                      fontWeight: 700,
                      color: paymentStatus === 'PAID' ? '#10B981' : paymentStatus === 'FAILED' ? '#EF4444' : paymentStatus === 'REFUNDED' ? '#7C3AED' : '#D97706',
                      backgroundColor: paymentStatus === 'PAID' ? '#D1FAE5' : paymentStatus === 'FAILED' ? '#FEE2E2' : paymentStatus === 'REFUNDED' ? '#EDE9FE' : '#FEF3C7',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {paymentStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Total Summary */}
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
                  <span>Shipping</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>₹{shippingCharge}</span>
                </div>
                <div style={{ height: '1px', backgroundColor: '#E5E7EB', margin: '0.5rem 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.05rem', color: '#111827' }}>
                    Grand Total
                  </span>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: '#2563EB', letterSpacing: '-0.03em' }}>
                    ₹{totalAmount}
                  </span>
                </div>
              </div>
            </div>

            {/* Support Box */}
            <div style={{ ...cardStyle, backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
              <h2 style={{ ...sectionTitleStyle, color: '#166534', marginBottom: '0.5rem' }}>
                <LifeBuoy size={16} /> Need help with your order?
              </h2>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', color: '#15803D', margin: '0 0 1rem 0' }}>
                Our support team is ready to assist you with any inquiries.
              </p>
              <button
                type="button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#FFFFFF',
                  color: '#166534',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  padding: '0.75rem',
                  borderRadius: '10px',
                  border: '1px solid #86EFAC',
                  cursor: 'pointer',
                  width: '100%',
                  boxShadow: '0 2px 4px rgba(22,101,52,0.05)',
                }}
              >
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .tracking-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 2.5rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .tracking-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }
      `}</style>
    </main>
  )
}
