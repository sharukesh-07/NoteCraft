import { useState, useEffect } from 'react'
import {
  Boxes,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  Plus,
  Minus,
  Save,
  Package,
  Layers,
  TrendingDown,
  Sparkles,
} from 'lucide-react'
import { getAdminStock, updateAdminStock, adjustAdminStock } from '../../services/adminService'

export default function AdminStock() {
  const [products, setProducts] = useState([])
  const [metrics, setMetrics] = useState({ totalStock: 0, inStockCount: 0, lowStockCount: 0, outOfStockCount: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState('ALL')
  const [stockInputs, setStockInputs] = useState({})
  const [updatingId, setUpdatingId] = useState(null)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const fetchStockData = async () => {
    setLoading(true)
    const res = await getAdminStock()
    if (res.success && res.data) {
      setProducts(res.data)
      setMetrics({
        totalStock: res.totalStock || 0,
        inStockCount: res.inStockCount || 0,
        lowStockCount: res.lowStockCount || 0,
        outOfStockCount: res.outOfStockCount || 0,
      })

      const initialMap = {}
      res.data.forEach((p) => {
        initialMap[p._id] = p.stock ?? 0
      })
      setStockInputs(initialMap)
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to fetch inventory' })
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchStockData()
  }, [])

  const handleStockInputChange = (id, val) => {
    setStockInputs((prev) => ({
      ...prev,
      [id]: val === '' ? '' : Number(val),
    }))
  }

  const handleQuickAdjust = async (id, delta, productName) => {
    setUpdatingId(id)
    setFeedback({ type: '', message: '' })

    const res = await adjustAdminStock(id, delta)
    setUpdatingId(null)

    if (res.success && res.data) {
      const newStock = res.data.stock
      setFeedback({
        type: 'success',
        message: `Stock for "${productName}" updated to ${newStock} units (${delta > 0 ? `+${delta}` : delta}).`,
      })
      setStockInputs((prev) => ({ ...prev, [id]: newStock }))
      setProducts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, stock: newStock } : p))
      )
      // Refresh metrics
      fetchStockData()
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to adjust stock.' })
    }
  }

  const handleSaveStock = async (id, productName) => {
    const val = stockInputs[id]
    if (val === '' || isNaN(Number(val)) || Number(val) < 0) {
      setFeedback({ type: 'error', message: 'Please enter a valid non-negative stock quantity.' })
      return
    }

    setUpdatingId(id)
    setFeedback({ type: '', message: '' })

    const res = await updateAdminStock(id, Number(val))
    setUpdatingId(null)

    if (res.success && res.data) {
      setFeedback({
        type: 'success',
        message: `Stock for "${productName}" saved as ${val} units.`,
      })
      setProducts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, stock: Number(val) } : p))
      )
      fetchStockData()
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to update stock.' })
    }
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.type?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())

    if (!matchesSearch) return false

    if (stockFilter === 'OUT_OF_STOCK') return p.stock === 0
    if (stockFilter === 'LOW_STOCK') return p.stock > 0 && p.stock <= 10
    if (stockFilter === 'IN_STOCK') return p.stock > 10
    return true
  })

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
            Inventory & Stock Management
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Monitor warehouse notebook stock, restock low inventory items, and prevent out-of-stock shortages.
          </p>
        </div>

        <button
          onClick={fetchStockData}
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
          <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh Stock
        </button>
      </div>

      {/* Inventory Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Total Stock */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            padding: '1.25rem',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
              Total Inventory Units
            </span>
            <Boxes size={18} color="#2563EB" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0F172A', marginTop: '0.5rem' }}>
            {metrics.totalStock} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#64748B' }}>units</span>
          </div>
        </div>

        {/* In Stock */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            padding: '1.25rem',
            border: '1px solid #DCFCE7',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
              In Stock (&gt;10 units)
            </span>
            <CheckCircle2 size={18} color="#16A34A" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#166534', marginTop: '0.5rem' }}>
            {metrics.inStockCount} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#15803D' }}>products</span>
          </div>
        </div>

        {/* Low Stock */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            padding: '1.25rem',
            border: '1px solid #FEF3C7',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#92400E', textTransform: 'uppercase' }}>
              Low Stock (1-10 units)
            </span>
            <AlertTriangle size={18} color="#D97706" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#92400E', marginTop: '0.5rem' }}>
            {metrics.lowStockCount} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#B45309' }}>products</span>
          </div>
        </div>

        {/* Out of Stock */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            padding: '1.25rem',
            border: '1px solid #FEE2E2',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#991B1B', textTransform: 'uppercase' }}>
              Out of Stock (0 units)
            </span>
            <AlertCircle size={18} color="#DC2626" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#991B1B', marginTop: '0.5rem' }}>
            {metrics.outOfStockCount} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#B91C1C' }}>products</span>
          </div>
        </div>
      </div>

      {/* Feedback Toast */}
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

      {/* Search & Filter Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          padding: '1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: '#F8FAFC',
            border: '1px solid #CBD5E1',
            borderRadius: '8px',
            padding: '0.45rem 0.85rem',
            flex: '1 1 260px',
            maxWidth: '420px',
          }}
        >
          <Search size={18} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search notebook by name or type..."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: 'All Items' },
            { id: 'IN_STOCK', label: 'In Stock (>10)' },
            { id: 'LOW_STOCK', label: 'Low Stock (1-10)' },
            { id: 'OUT_OF_STOCK', label: 'Out of Stock (0)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStockFilter(tab.id)}
              style={{
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: stockFilter === tab.id ? '#2563EB' : '#E2E8F0',
                backgroundColor: stockFilter === tab.id ? '#EFF6FF' : '#FFFFFF',
                color: stockFilter === tab.id ? '#2563EB' : '#64748B',
                fontWeight: 600,
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Table */}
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
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Product</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Current Stock</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status Badge</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Adjust</th>
                <th style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right' }}>Set Exact Quantity</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ padding: '3.5rem', textAlign: 'center', color: '#94A3B8' }}>
                    <RefreshCw size={24} className="spin" style={{ margin: '0 auto 0.5rem' }} />
                    <div>Loading stock inventory...</div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '3.5rem', textAlign: 'center', color: '#94A3B8' }}>
                    <Package size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                    <div style={{ fontWeight: 600, color: '#64748B' }}>No products matched this filter</div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const currentVal = stockInputs[p._id] ?? p.stock
                  const isLow = p.stock > 0 && p.stock <= 10
                  const isOut = p.stock === 0
                  const isDirty = currentVal !== p.stock

                  return (
                    <tr key={p._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      {/* Product Thumbnail & Details */}
                      <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '8px',
                            backgroundColor: '#F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            flexShrink: 0,
                            border: '1px solid #E2E8F0',
                          }}
                        >
                          {p.image ? (
                            <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <Package size={20} color="#64748B" />
                          )}
                        </div>
                        <div>
                          <span style={{ fontWeight: 700, color: '#0F172A', display: 'block', fontSize: '0.95rem' }}>
                            {p.name}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                            Type: <strong>{p.type}</strong> • Base {p.pages || 80} Pages
                          </span>
                        </div>
                      </td>

                      {/* Current Stock */}
                      <td style={{ padding: '1rem', fontWeight: 800, fontSize: '1.05rem', color: '#0F172A' }}>
                        {p.stock} <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#64748B' }}>units</span>
                      </td>

                      {/* Status Badge */}
                      <td style={{ padding: '1rem' }}>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            padding: '0.3rem 0.7rem',
                            borderRadius: '6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            backgroundColor: isOut ? '#FEE2E2' : isLow ? '#FEF3C7' : '#DCFCE7',
                            color: isOut ? '#991B1B' : isLow ? '#92400E' : '#166534',
                            border: `1px solid ${isOut ? '#FECACA' : isLow ? '#FDE68A' : '#BBF7D0'}`,
                          }}
                        >
                          {isOut ? (
                            <>
                              <AlertCircle size={13} /> Out of Stock
                            </>
                          ) : isLow ? (
                            <>
                              <AlertTriangle size={13} /> Low Stock (≤10)
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={13} /> In Stock
                            </>
                          )}
                        </span>
                      </td>

                      {/* Quick Adjust buttons */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            disabled={updatingId === p._id}
                            onClick={() => handleQuickAdjust(p._id, 10, p.name)}
                            style={{
                              padding: '0.25rem 0.55rem',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              color: '#1E293B',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === p._id}
                            onClick={() => handleQuickAdjust(p._id, 50, p.name)}
                            style={{
                              padding: '0.25rem 0.55rem',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              color: '#1E293B',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            +50
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === p._id}
                            onClick={() => handleQuickAdjust(p._id, 100, p.name)}
                            style={{
                              padding: '0.25rem 0.55rem',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              color: '#1E293B',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            +100
                          </button>
                          {p.stock >= 10 && (
                            <button
                              type="button"
                              disabled={updatingId === p._id}
                              onClick={() => handleQuickAdjust(p._id, -10, p.name)}
                              style={{
                                padding: '0.25rem 0.55rem',
                                borderRadius: '6px',
                                border: '1px solid #FECACA',
                                backgroundColor: '#FEF2F2',
                                color: '#991B1B',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              -10
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Exact Set Input & Save */}
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={currentVal}
                            onChange={(e) => handleStockInputChange(p._id, e.target.value)}
                            style={{
                              width: '85px',
                              padding: '0.4rem 0.5rem',
                              borderRadius: '6px',
                              border: isDirty ? '2px solid #2563EB' : '1px solid #CBD5E1',
                              backgroundColor: isDirty ? '#EFF6FF' : '#FFFFFF',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '0.9rem',
                              fontWeight: 700,
                              textAlign: 'center',
                              outline: 'none',
                            }}
                          />

                          <button
                            onClick={() => handleSaveStock(p._id, p.name)}
                            disabled={updatingId === p._id}
                            style={{
                              padding: '0.45rem 0.9rem',
                              borderRadius: '6px',
                              backgroundColor: isDirty ? '#2563EB' : '#F1F5F9',
                              color: isDirty ? '#FFFFFF' : '#475569',
                              border: 'none',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              cursor: updatingId === p._id ? 'not-allowed' : 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              transition: 'all 0.15s',
                            }}
                          >
                            <Save size={14} /> {updatingId === p._id ? 'Saving...' : 'Set'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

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
