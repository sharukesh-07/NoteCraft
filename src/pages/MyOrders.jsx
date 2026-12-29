import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, ArrowRight, BookOpen, AlertCircle, ShoppingBag, ArrowLeft, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getMyOrders } from '../services/orderService'

// ── Shared Notebook Thumbnail ────────────────────────────────────────────────
function NotebookThumb({ coverType, croppedCoverImage }) {
  const isCustom = coverType === 'upload' && croppedCoverImage

  return (
    <div
      style={{
        width: '40px',
        height: '56px',
        borderRadius: '2px 4px 4px 2px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.08)',
        flexShrink: 0,
      }}
    >
      <div style={{ width: '4px', backgroundColor: '#1E293B', height: '100%', flexShrink: 0 }} />
      <div
        style={{
          flex: 1,
          height: '100%',
          backgroundImage: isCustom ? `url(${croppedCoverImage})` : 'linear-gradient(135deg, #1E3A8A 0%, #1E293B 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {!isCustom && <BookOpen size={10} color="rgba(255,255,255,0.5)" />}
      </div>
    </div>
  )
}

export default function MyOrders() {
  const { isAuthenticated, user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const fetchOrders = async () => {
    setLoading(true)
    setError('')
    const res = await getMyOrders()
    if (res.success) {
      setOrders(res.data || [])
    } else {
      setError(res.message || 'Unable to load orders')
    }
    setLoading(false)
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!authLoading) {
      if (isAuthenticated) {
        fetchOrders()
      } else {
        setLoading(false)
      }
    }
  }, [isAuthenticated, authLoading])

  const formatDate = (isoString) => {
    if (!isoString) return ''
    const date = new Date(isoString)
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'DELIVERED':
        return { bg: '#D1FAE5', text: '#065F46' }
      case 'CANCELLED':
        return { bg: '#FEE2E2', text: '#991B1B' }
      case 'SHIPPED':
        return { bg: '#DBEAFE', text: '#1E40AF' }
      case 'PROCESSING':
      case 'CONFIRMED':
        return { bg: '#E0E7FF', text: '#3730A3' }
      default:
        return { bg: '#FEF3C7', text: '#92400E' }
    }
  }

  const cardStyle = {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E5E7EB',
    padding: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
  }

  if (authLoading || loading) {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'Inter, sans-serif', color: '#6B7280' }}>
          <span
            style={{
              width: '20px',
              height: '20px',
              border: '2px solid #2563EB',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          Loading orders...
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <main
        style={{
          backgroundColor: '#FAFAFA',
          minHeight: 'calc(100vh - 64px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.25rem',
          textAlign: 'center',
        }}
      >
        <div style={{ ...cardStyle, maxWidth: '420px', width: '100%', padding: '2.5rem 1.5rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <Package size={30} />
          </div>
          <h2 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.35rem', color: '#111827', margin: '0 0 0.5rem 0' }}>
            Please Log In
          </h2>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', color: '#6B7280', margin: '0 0 1.5rem 0' }}>
            You need to be logged in to view your order history.
          </p>
          <Link
            to="/account"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.9rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '10px',
              textDecoration: 'none',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            Go to Login
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2.5rem 1.25rem 5rem',
      }}
    >
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Navigation back to Account */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/account"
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
            <ArrowLeft size={16} /> Back to Profile
          </Link>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 800,
                  fontSize: '2rem',
                  color: '#111827',
                  margin: '0 0 0.25rem 0',
                  letterSpacing: '-0.03em',
                }}
              >
                My Orders
              </h1>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: '#6B7280', margin: 0 }}>
                Manage and track all orders placed with your NoteCraft account.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchOrders}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.9rem',
                borderRadius: '8px',
                border: '1px solid #D1D5DB',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* Orders List */}
        {orders.length === 0 ? (
          <div style={{ ...cardStyle, textAlign: 'center', padding: '4rem 1.5rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Package size={30} color="#9CA3AF" />
            </div>
            <h3 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.2rem', color: '#111827', margin: '0 0 0.5rem 0' }}>
              No orders found
            </h3>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: '#6B7280', margin: '0 0 1.5rem 0', maxWidth: '380px', marginInline: 'auto' }}>
              You haven't placed any orders yet. Explore our custom notebook collection!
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
                padding: '0.75rem 1.5rem',
                borderRadius: '10px',
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
              }}
            >
              <ShoppingBag size={18} /> Start Shopping
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {orders.map((order) => {
              const badge = getStatusBadgeStyle(order.status)
              return (
                <div
                  key={order._id || order.orderNumber}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E5E7EB',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  }}
                >
                  {/* Order Header */}
                  <div
                    style={{
                      backgroundColor: '#F9FAFB',
                      borderBottom: '1px solid #E5E7EB',
                      padding: '1.25rem 1.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '1.75rem', flexWrap: 'wrap' }}>
                      <div>
                        <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Order Number</span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '1rem', fontWeight: 800, color: '#111827' }}>#{order.orderNumber}</span>
                      </div>
                      <div>
                        <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Date</span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', fontWeight: 600, color: '#374151' }}>{formatDate(order.createdAt)}</span>
                      </div>
                      <div>
                        <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Total Amount</span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', fontWeight: 800, color: '#2563EB' }}>₹{order.totalAmount}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order.orderNumber}`)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.55rem 1.1rem',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        backgroundColor: '#FFFFFF',
                        color: '#111827',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                    >
                      View Order <ArrowRight size={14} />
                    </button>
                  </div>

                  {/* Order Body */}
                  <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {/* Status Badges */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '999px',
                          backgroundColor: badge.bg,
                          color: badge.text,
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {order.status || 'PENDING'}
                      </span>
                      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', color: '#6B7280', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        Payment: <strong style={{ color: '#374151' }}>{order.paymentMethod === 'ONLINE' ? 'Online' : 'COD'}</strong>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '999px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.03em',
                          backgroundColor: order.paymentStatus === 'PAID' ? '#D1FAE5' : order.paymentStatus === 'FAILED' ? '#FEE2E2' : order.paymentStatus === 'REFUNDED' ? '#EDE9FE' : '#FEF3C7',
                          color: order.paymentStatus === 'PAID' ? '#065F46' : order.paymentStatus === 'FAILED' ? '#991B1B' : order.paymentStatus === 'REFUNDED' ? '#5B21B6' : '#92400E',
                        }}>
                          {order.paymentStatus || 'PENDING'}
                        </span>
                      </span>
                    </div>

                    {/* Items List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {order.items?.map((item, i) => (
                        <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <NotebookThumb
                            coverType={item.customization?.coverType}
                            croppedCoverImage={item.customization?.croppedCoverImage}
                          />
                          <div style={{ flex: 1 }}>
                            <h4 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: '#111827', margin: '0 0 0.2rem 0' }}>
                              {item.productName}
                            </h4>
                            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', color: '#6B7280', margin: 0 }}>
                              {item.pages || 80} Pages • Qty: {item.quantity} • ₹{item.unitPrice} each
                            </p>
                          </div>
                          <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>
                            ₹{item.totalPrice}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
