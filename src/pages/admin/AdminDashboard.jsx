import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Activity,
  ArrowUpRight,
  Boxes,
  Tag,
  RefreshCw,
} from 'lucide-react'
import { getDashboardStats } from '../../services/adminService'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    setLoading(true)
    setError('')
    const res = await getDashboardStats()
    if (res.success && res.data) {
      setStats(res.data)
    } else {
      setError(res.message || 'Failed to load dashboard data')
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const statCards = [
    {
      label: 'Total Sales',
      value: stats ? `₹${(stats.totalSales || 0).toLocaleString('en-IN')}` : '₹0',
      icon: IndianRupee,
      color: '#059669',
      bgColor: '#ECFDF5',
      borderColor: '#A7F3D0',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: '#2563EB',
      bgColor: '#EFF6FF',
      borderColor: '#BFDBFE',
      link: '/admin/orders',
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: '#7C3AED',
      bgColor: '#F5F3FF',
      borderColor: '#DDD6FE',
      link: '/admin/products',
    },
    {
      label: 'Low Stock Items',
      value: stats?.lowStockProducts ?? 0,
      icon: AlertTriangle,
      color: '#DC2626',
      bgColor: '#FEF2F2',
      borderColor: '#FECACA',
      link: '/admin/stock',
    },
  ]

  const orderStatusCards = [
    {
      label: 'Pending',
      value: stats?.pendingOrders ?? 0,
      icon: Clock,
      color: '#D97706',
      bgColor: '#FFFBEB',
      borderColor: '#FDE68A',
    },
    {
      label: 'Processing',
      value: stats?.processingOrders ?? 0,
      icon: Activity,
      color: '#2563EB',
      bgColor: '#EFF6FF',
      borderColor: '#BFDBFE',
    },
    {
      label: 'Shipped',
      value: stats?.shippedOrders ?? 0,
      icon: Truck,
      color: '#4F46E5',
      bgColor: '#EEF2FF',
      borderColor: '#C7D2FE',
    },
    {
      label: 'Delivered',
      value: stats?.deliveredOrders ?? 0,
      icon: CheckCircle2,
      color: '#16A34A',
      bgColor: '#F0FDF4',
      borderColor: '#BBF7D0',
    },
  ]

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
          marginBottom: '2rem',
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
            Dashboard Overview
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Real-time sales, order fulfillment, and product stock metrics.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 1.1rem',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            color: '#334155',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div
          style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            padding: '0.85rem 1.25rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Primary Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        {statCards.map((card, idx) => {
          const Icon = card.icon
          const content = (
            <div
              key={idx}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '1.25rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#64748B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    display: 'block',
                    marginBottom: '0.35rem',
                  }}
                >
                  {card.label}
                </span>
                <span
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    color: '#0F172A',
                    letterSpacing: '-0.03em',
                    lineHeight: 1.1,
                  }}
                >
                  {loading ? '...' : card.value}
                </span>
              </div>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '10px',
                  backgroundColor: card.bgColor,
                  border: `1px solid ${card.borderColor}`,
                  color: card.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={22} />
              </div>
            </div>
          )

          return card.link ? (
            <Link key={idx} to={card.link} style={{ textDecoration: 'none' }}>
              {content}
            </Link>
          ) : (
            <div key={idx}>{content}</div>
          )
        })}
      </div>

      {/* Order Fulfillment Breakdown */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2
          style={{
            fontSize: '1.1rem',
            fontWeight: 700,
            color: '#1E293B',
            marginBottom: '1rem',
          }}
        >
          Order Pipeline Status
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
          }}
        >
          {orderStatusCards.map((card, idx) => {
            const Icon = card.icon
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: card.bgColor,
                  borderRadius: '12px',
                  border: `1px solid ${card.borderColor}`,
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    backgroundColor: '#FFFFFF',
                    color: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                  }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: card.color,
                      textTransform: 'uppercase',
                      display: 'block',
                    }}
                  >
                    {card.label}
                  </span>
                  <span
                    style={{
                      fontSize: '1.4rem',
                      fontWeight: 800,
                      color: '#0F172A',
                      lineHeight: 1.1,
                    }}
                  >
                    {loading ? '-' : card.value}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Grid: Recent Orders & Low Stock Warning */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem',
        }}
      >
        {/* Recent Orders Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>
              Recent Orders
            </h3>
            <Link
              to="/admin/orders"
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#2563EB',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              View All <ArrowUpRight size={14} />
            </Link>
          </div>

          {stats?.recentOrders?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.recentOrders.map((order) => (
                <div
                  key={order._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #F1F5F9',
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1E293B' }}>
                      {order.orderNumber}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748B' }}>
                      {order.customer?.name} • {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0F172A', display: 'block' }}>
                      ₹{order.totalAmount}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.15rem 0.45rem',
                        borderRadius: '4px',
                        backgroundColor:
                          order.status === 'DELIVERED'
                            ? '#DCFCE7'
                            : order.status === 'CANCELLED'
                            ? '#FEE2E2'
                            : '#FEF3C7',
                        color:
                          order.status === 'DELIVERED'
                            ? '#166534'
                            : order.status === 'CANCELLED'
                            ? '#991B1B'
                            : '#92400E',
                      }}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
              No orders placed yet.
            </p>
          )}
        </div>

        {/* Low Stock Items Alert */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>
              Low Stock Warnings
            </h3>
            <Link
              to="/admin/stock"
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#2563EB',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              Manage Stock <ArrowUpRight size={14} />
            </Link>
          </div>

          {stats?.lowStockList?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.lowStockList.map((prod) => (
                <div
                  key={prod._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#991B1B' }}>
                      {prod.name}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#7F1D1D' }}>
                      Type: {prod.type}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        color: prod.stock === 0 ? '#DC2626' : '#D97706',
                        display: 'block',
                      }}
                    >
                      {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} left`}
                    </span>
                    <Link
                      to="/admin/stock"
                      style={{
                        fontSize: '0.75rem',
                        color: '#2563EB',
                        textDecoration: 'underline',
                        fontWeight: 600,
                      }}
                    >
                      Restock →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <CheckCircle2 size={32} color="#16A34A" style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ margin: 0, color: '#166534', fontWeight: 600, fontSize: '0.9rem' }}>
                All active products have healthy stock levels!
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .spin-icon {
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
