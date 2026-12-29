import { useState, useEffect } from 'react'
import {
  ShoppingBag,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  X,
  RefreshCw,
  CreditCard,
  MapPin,
  User,
  Filter,
  ArrowUpDown,
  Phone,
  Mail,
  Calendar,
  Layers,
  Check,
  XCircle,
  PackageCheck,
  SendHorizontal,
} from 'lucide-react'
import { getAdminOrders, updateAdminOrderStatus } from '../../services/adminService'

const ORDER_STATUSES = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]

const PAYMENT_METHODS = ['ALL', 'COD', 'ONLINE']
const PAYMENT_STATUSES = ['ALL', 'PENDING', 'PAID', 'FAILED']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [methodFilter, setMethodFilter] = useState('ALL')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL')
  const [sortOrder, setSortOrder] = useState('newest')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  // Details Modal
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const fetchOrders = async () => {
    setLoading(true)
    const res = await getAdminOrders({
      status: statusFilter,
      paymentMethod: methodFilter,
      paymentStatus: paymentStatusFilter,
      sort: sortOrder,
      search: search.trim() ? search.trim() : undefined,
    })

    if (res.success && res.data) {
      setOrders(res.data)
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to fetch orders' })
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchOrders()
  }, [statusFilter, methodFilter, paymentStatusFilter, sortOrder])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchOrders()
  }

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingStatusId(orderId)
    setFeedback({ type: '', message: '' })

    const res = await updateAdminOrderStatus(orderId, newStatus)
    setUpdatingStatusId(null)

    if (res.success && res.data) {
      setFeedback({
        type: 'success',
        message: `Order status successfully updated to ${newStatus}`,
      })
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId || o.orderNumber === orderId ? res.data : o))
      )
      if (selectedOrder && (selectedOrder._id === orderId || selectedOrder.orderNumber === orderId)) {
        setSelectedOrder(res.data)
      }
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to update order status' })
    }
  }

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase()
    switch (s) {
      case 'DELIVERED':
        return { bg: '#DCFCE7', color: '#166534', border: '#BBF7D0', icon: CheckCircle2 }
      case 'SHIPPED':
        return { bg: '#EEF2FF', color: '#4338CA', border: '#C7D2FE', icon: Truck }
      case 'PROCESSING':
        return { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE', icon: RefreshCw }
      case 'CONFIRMED':
        return { bg: '#F0FDFA', color: '#0F766E', border: '#99F6E4', icon: PackageCheck }
      case 'CANCELLED':
        return { bg: '#FEF2F2', color: '#991B1B', border: '#FECACA', icon: XCircle }
      case 'PENDING':
      default:
        return { bg: '#FFFBEB', color: '#92400E', border: '#FDE68A', icon: Clock }
    }
  }

  const getPaymentStatusBadge = (status) => {
    const s = (status || 'PENDING').toUpperCase()
    if (s === 'PAID') return { bg: '#DCFCE7', color: '#166534', label: 'PAID' }
    if (s === 'FAILED') return { bg: '#FEE2E2', color: '#991B1B', label: 'FAILED' }
    return { bg: '#FEF3C7', color: '#92400E', label: 'PENDING' }
  }

  // Allowed transitions
  const getAllowedNextStatuses = (currentStatus) => {
    const s = (currentStatus || '').toUpperCase()
    if (s === 'PENDING') return ['CONFIRMED', 'CANCELLED']
    if (s === 'CONFIRMED') return ['PROCESSING', 'CANCELLED']
    if (s === 'PROCESSING') return ['SHIPPED', 'CANCELLED']
    if (s === 'SHIPPED') return ['DELIVERED']
    return []
  }

  return (
    <div>
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 0.25rem 0',
              letterSpacing: '-0.03em',
            }}
          >
            Order Management
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Process customer orders, update tracking statuses, and inspect customized notebook specifications.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.6rem 1rem',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            color: '#334155',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh Orders
        </button>
      </div>

      {/* Feedback Alert */}
      {feedback.message && (
        <div
          style={{
            backgroundColor: feedback.type === 'success' ? '#ECFDF5' : '#FEF2F2',
            border: `1px solid ${feedback.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            color: feedback.type === 'success' ? '#065F46' : '#991B1B',
            padding: '0.85rem 1.25rem',
            borderRadius: '10px',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 500,
          }}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {feedback.message}
        </div>
      )}

      {/* Filters, Search & Sorting Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          padding: '1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        {/* Top row: Search & Sorting */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', flex: '1 1 320px', maxWidth: '500px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '0.5rem 0.85rem',
                width: '100%',
              }}
            >
              <Search size={18} color="#94A3B8" />
              <input
                type="text"
                placeholder="Search order #, customer name, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  width: '100%',
                  fontSize: '0.9rem',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Search
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#475569' }}>
              <ArrowUpDown size={15} color="#64748B" />
              <span style={{ fontWeight: 600 }}>Sort:</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                style={{
                  padding: '0.4rem 0.6rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: 600 }}>
              {orders.length} {orders.length === 1 ? 'Order' : 'Orders'} Found
            </span>
          </div>
        </div>

        {/* Second row: Status & Payment Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', paddingTop: '1rem' }}>
          {/* Order Status Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748B', marginRight: '0.25rem', textTransform: 'uppercase' }}>Status:</span>
            {ORDER_STATUSES.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: statusFilter === status ? '#2563EB' : '#E2E8F0',
                  backgroundColor: statusFilter === status ? '#EFF6FF' : '#FFFFFF',
                  color: statusFilter === status ? '#2563EB' : '#64748B',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Payment Method & Payment Status dropdowns */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
              <span style={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Payment Method:</span>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                style={{
                  padding: '0.35rem 0.6rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m === 'ALL' ? 'All Methods' : m}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
              <span style={{ fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Payment Status:</span>
              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                style={{
                  padding: '0.35rem 0.6rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              >
                {PAYMENT_STATUSES.map((ps) => (
                  <option key={ps} value={ps}>{ps === 'ALL' ? 'All Payment Statuses' : ps}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.9rem',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Order ID</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Customer</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Date</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Amount</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Payment</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Order Status</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ padding: '3.5rem', textAlign: 'center', color: '#94A3B8' }}>
                    <RefreshCw size={24} className="spin" style={{ margin: '0 auto 0.5rem' }} />
                    <div>Loading orders from server...</div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '3.5rem', textAlign: 'center', color: '#94A3B8' }}>
                    <ShoppingBag size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                    <div style={{ fontWeight: 600, color: '#64748B' }}>No orders found matching filters</div>
                    <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Try changing search terms or resetting filters.</div>
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const badge = getStatusBadge(o.status)
                  const payBadge = getPaymentStatusBadge(o.paymentStatus)
                  const allowedNext = getAllowedNextStatuses(o.status)
                  const isDelivered = o.status === 'DELIVERED'
                  const isCancelled = o.status === 'CANCELLED'

                  return (
                    <tr key={o._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      {/* Order ID */}
                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontWeight: 800, color: '#0F172A', display: 'block', fontSize: '0.95rem' }}>
                          #{o.orderNumber}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                          {o.items?.length || 0} {(o.items?.length === 1 ? 'item' : 'items')}
                        </span>
                      </td>

                      {/* Customer */}
                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontWeight: 600, color: '#1E293B', display: 'block' }}>
                          {o.customer?.name || 'Customer'}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block' }}>
                          📞 {o.customer?.phone || 'N/A'}
                        </span>
                        {o.customer?.email && (
                          <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>
                            ✉️ {o.customer.email}
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td style={{ padding: '1rem', color: '#475569', fontSize: '0.85rem' }}>
                        <span style={{ fontWeight: 600, color: '#1E293B', display: 'block' }}>
                          {new Date(o.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                          {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      {/* Amount */}
                      <td style={{ padding: '1rem', fontWeight: 800, color: '#0F172A', fontSize: '1rem' }}>
                        ₹{o.totalAmount}
                      </td>

                      {/* Payment */}
                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', display: 'block' }}>
                          {o.paymentMethod === 'ONLINE' ? 'Online' : 'COD'}
                        </span>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.15rem 0.5rem',
                            borderRadius: '999px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            backgroundColor: payBadge.bg,
                            color: payBadge.color,
                            marginTop: '0.2rem',
                          }}
                        >
                          {payBadge.label}
                        </span>
                      </td>

                      {/* Order Status */}
                      <td style={{ padding: '1rem' }}>
                        {isDelivered || isCancelled ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              padding: '0.35rem 0.7rem',
                              borderRadius: '6px',
                              border: `1px solid ${badge.border}`,
                              backgroundColor: badge.bg,
                              color: badge.color,
                              fontSize: '0.8rem',
                              fontWeight: 700,
                            }}
                          >
                            <badge.icon size={14} /> {o.status}
                          </span>
                        ) : (
                          <select
                            value={o.status}
                            disabled={updatingStatusId === o._id}
                            onChange={(e) => handleStatusChange(o._id, e.target.value)}
                            style={{
                              padding: '0.35rem 0.6rem',
                              borderRadius: '6px',
                              border: `1px solid ${badge.border}`,
                              backgroundColor: badge.bg,
                              color: badge.color,
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              outline: 'none',
                            }}
                          >
                            <option value={o.status}>{o.status} (Current)</option>
                            {allowedNext.map((nextSt) => (
                              <option key={nextSt} value={nextSt}>
                                → Move to {nextSt}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button
                          onClick={() => setSelectedOrder(o)}
                          style={{
                            padding: '0.45rem 0.85rem',
                            borderRadius: '6px',
                            border: '1px solid #CBD5E1',
                            backgroundColor: '#FFFFFF',
                            color: '#2563EB',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                          }}
                        >
                          <Eye size={15} /> Details
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comprehensive Order Details Modal */}
      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '1.25rem',
            backdropFilter: 'blur(2px)',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              maxWidth: '750px',
              width: '100%',
              maxHeight: '92vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>
                    Order #{selectedOrder.orderNumber}
                  </h2>
                  <span
                    style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      backgroundColor: getStatusBadge(selectedOrder.status).bg,
                      color: getStatusBadge(selectedOrder.status).color,
                      border: `1px solid ${getStatusBadge(selectedOrder.status).border}`,
                    }}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.2rem', display: 'block' }}>
                  Created: {new Date(selectedOrder.createdAt).toLocaleString()} | Updated: {new Date(selectedOrder.updatedAt || selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Quick Status Transitions Panel */}
              {getAllowedNextStatuses(selectedOrder.status).length > 0 && (
                <div
                  style={{
                    backgroundColor: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    borderRadius: '12px',
                    padding: '1rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E40AF', display: 'block' }}>
                      Update Order Status:
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#3B82F6' }}>
                      Advance order through next fulfillment stage.
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {getAllowedNextStatuses(selectedOrder.status).map((nextSt) => (
                      <button
                        key={nextSt}
                        disabled={updatingStatusId === selectedOrder._id}
                        onClick={() => handleStatusChange(selectedOrder._id, nextSt)}
                        style={{
                          padding: '0.45rem 0.9rem',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: nextSt === 'CANCELLED' ? '#DC2626' : '#2563EB',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        {nextSt === 'CANCELLED' ? <XCircle size={14} /> : <Check size={14} />}
                        Set as {nextSt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer & Shipping Summary */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1rem',
                }}
              >
                {/* Customer Information */}
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    borderRadius: '10px',
                    padding: '1.1rem',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <h4 style={{ margin: '0 0 0.6rem 0', fontSize: '0.85rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '0.4rem', textTransform: 'uppercase' }}>
                    <User size={15} color="#2563EB" /> Customer Information
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>
                      {selectedOrder.customer?.name || 'N/A'}
                    </span>
                    <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Phone size={13} /> {selectedOrder.customer?.phone || 'N/A'}
                    </span>
                    {selectedOrder.customer?.email && (
                      <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Mail size={13} /> {selectedOrder.customer.email}
                      </span>
                    )}
                  </div>
                </div>

                {/* Shipping Address */}
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    borderRadius: '10px',
                    padding: '1.1rem',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <h4 style={{ margin: '0 0 0.6rem 0', fontSize: '0.85rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '0.4rem', textTransform: 'uppercase' }}>
                    <MapPin size={15} color="#2563EB" /> Shipping Address
                  </h4>
                  <div style={{ fontSize: '0.85rem', color: '#334155', lineHeight: 1.5 }}>
                    <span style={{ fontWeight: 700, color: '#0F172A', display: 'block' }}>
                      {selectedOrder.shippingAddress?.fullName || selectedOrder.customer?.name}
                    </span>
                    <div>{selectedOrder.shippingAddress?.addressLine1}</div>
                    {selectedOrder.shippingAddress?.addressLine2 && (
                      <div>{selectedOrder.shippingAddress.addressLine2}</div>
                    )}
                    <div>
                      {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items with Customization Breakdown */}
              <div>
                <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Ordered Notebooks ({selectedOrder.items?.length || 0})
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        padding: '0.9rem',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                        {/* Custom Cover Preview Thumbnail */}
                        {item.customization?.coverType === 'upload' && item.customization?.croppedCoverImage ? (
                          <img
                            src={item.customization.croppedCoverImage}
                            alt="Custom Cover"
                            style={{
                              width: '48px',
                              height: '64px',
                              borderRadius: '4px',
                              objectFit: 'cover',
                              border: '1px solid #CBD5E1',
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '48px',
                              height: '64px',
                              borderRadius: '4px',
                              backgroundColor: '#1E293B',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#94A3B8',
                              flexShrink: 0,
                            }}
                          >
                            <Layers size={18} />
                          </div>
                        )}

                        <div>
                          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0F172A', display: 'block' }}>
                            {item.productName}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#64748B', display: 'block' }}>
                            Type: {item.productType || 'Standard'} • {item.pages || 80} Pages • Qty: {item.quantity} × ₹{item.unitPrice}
                          </span>

                          {/* Customization Details */}
                          <div style={{ marginTop: '0.35rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                            {item.customization?.nameOnCover && (
                              <span style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: 600 }}>
                                ✍️ Name on Cover: &ldquo;{item.customization.nameOnCover}&rdquo;
                              </span>
                            )}
                            {item.customization?.collegeName && (
                              <span style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: 600 }}>
                                🏛️ College / Org: &ldquo;{item.customization.collegeName}&rdquo;
                              </span>
                            )}
                            {item.customization?.croppedLogoImage && (
                              <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
                                🖼️ Custom Logo Included
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, fontSize: '1rem', color: '#0F172A', display: 'block' }}>
                          ₹{item.totalPrice}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                          ₹{item.unitPrice} / unit
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment & Order Totals Summary */}
              <div
                style={{
                  borderTop: '1px solid #E2E8F0',
                  paddingTop: '1rem',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  alignItems: 'center',
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                    Payment Information
                  </h4>
                  <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                    <div>
                      Method: <strong>{selectedOrder.paymentMethod || 'COD'}</strong>
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      Status:{' '}
                      <span
                        style={{
                          fontWeight: 700,
                          color: getPaymentStatusBadge(selectedOrder.paymentStatus).color,
                        }}
                      >
                        {selectedOrder.paymentStatus || 'PENDING'}
                      </span>
                    </div>
                    {selectedOrder.razorpayOrderId && (
                      <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                        RP Order: {selectedOrder.razorpayOrderId}
                      </div>
                    )}
                    {selectedOrder.razorpayPaymentId && (
                      <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                        RP Payment: {selectedOrder.razorpayPaymentId}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                    Subtotal: <strong>₹{selectedOrder.subtotal}</strong>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.15rem' }}>
                    Shipping Charge: <strong>₹{selectedOrder.shippingCharge || 0}</strong>
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', marginTop: '0.35rem' }}>
                    Total Amount: ₹{selectedOrder.totalAmount}
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: '1rem 1.5rem',
                borderTop: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: '8px',
                  backgroundColor: '#2563EB',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  )
}
