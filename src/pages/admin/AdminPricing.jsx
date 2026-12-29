import { useState, useEffect } from 'react'
import { Tag, Save, CheckCircle2, AlertCircle, RefreshCw, IndianRupee } from 'lucide-react'
import { getAdminPricing, updateAllAdminPricing } from '../../services/adminService'
import { useApp } from '../../context/AppContext'

export default function AdminPricing() {
  const { refreshPricing } = useApp()
  const [pricingList, setPricingList] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const fetchPricing = async () => {
    setLoading(true)
    const res = await getAdminPricing()
    if (res.success && Array.isArray(res.data)) {
      setPricingList(
        res.data.map((item) => ({
          ...item,
          currentPrice: Number(item.price),
          newPrice: Number(item.price),
          isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
        }))
      )
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to load pricing table' })
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchPricing()
  }, [])

  const handlePriceChange = (index, value) => {
    const next = [...pricingList]
    next[index] = {
      ...next[index],
      newPrice: value === '' ? '' : Number(value),
    }
    setPricingList(next)
  }

  const handleToggleActive = (index) => {
    const next = [...pricingList]
    next[index] = {
      ...next[index],
      isActive: !next[index].isActive,
    }
    setPricingList(next)
  }

  const handleSaveAll = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: '', message: '' })

    // Validate
    for (const item of pricingList) {
      const p = item.newPrice !== undefined ? item.newPrice : item.price
      if (p === '' || isNaN(Number(p)) || Number(p) < 0) {
        setFeedback({
          type: 'error',
          message: `Please provide a valid non-negative price for ${item.pageCount} pages.`,
        })
        setSaving(false)
        return
      }
    }

    const payload = pricingList.map((item) => ({
      pageCount: Number(item.pageCount),
      price: Number(item.newPrice !== undefined ? item.newPrice : item.price),
      isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
    }))

    const res = await updateAllAdminPricing(payload)
    setSaving(false)

    if (res.success) {
      setFeedback({
        type: 'success',
        message: 'Authoritative page pricing updated successfully! Storefront will now use these prices.',
      })
      await refreshPricing()
      await fetchPricing()
    } else {
      setFeedback({ type: 'error', message: res.message || 'Failed to update pricing.' })
    }
  }

  return (
    <div>
      {/* Header */}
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
            Central Page Pricing
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Set authoritative notebook prices by page count. The backend and customer customization automatically sync with these rates.
          </p>
        </div>

        <button
          onClick={fetchPricing}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.6rem 0.9rem',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            color: '#334155',
            fontWeight: 600,
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Feedback Alert */}
      {feedback.message && (
        <div
          style={{
            backgroundColor: feedback.type === 'success' ? '#ECFDF5' : '#FEF2F2',
            border: `1px solid ${feedback.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            color: feedback.type === 'success' ? '#065F46' : '#991B1B',
            padding: '0.75rem 1.25rem',
            borderRadius: '8px',
            marginBottom: '1.25rem',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {feedback.message}
        </div>
      )}

      {/* Pricing Form / Table Card */}
      <form onSubmit={handleSaveAll}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>
              Notebook Page Tier Rates
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
              Standard options available for notebook customizer and checkout calculations.
            </span>
          </div>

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
                <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '0.85rem 1.5rem', color: '#64748B', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Page Tier</th>
                  <th style={{ padding: '0.85rem 1.5rem', color: '#64748B', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Current Price</th>
                  <th style={{ padding: '0.85rem 1.5rem', color: '#64748B', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>New Price (₹)</th>
                  <th style={{ padding: '0.85rem 1.5rem', color: '#64748B', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: '#94A3B8' }}>
                      Loading pricing settings...
                    </td>
                  </tr>
                ) : (
                  pricingList.map((item, idx) => (
                    <tr key={item._id || item.pageCount} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0F172A' }}>
                          {item.pageCount} Pages
                        </span>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748B' }}>
                          Standard Notebook Size
                        </span>
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, fontSize: '1rem', color: '#64748B' }}>
                        ₹{item.currentPrice !== undefined ? item.currentPrice : item.price}
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            maxWidth: '160px',
                            backgroundColor: '#F8FAFC',
                            border: '1px solid #CBD5E1',
                            borderRadius: '8px',
                            padding: '0.4rem 0.75rem',
                          }}
                        >
                          <span style={{ color: '#64748B', fontWeight: 700 }}>₹</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            required
                            value={item.newPrice !== undefined ? item.newPrice : item.price}
                            onChange={(e) => handlePriceChange(idx, e.target.value)}
                            style={{
                              border: 'none',
                              backgroundColor: 'transparent',
                              outline: 'none',
                              width: '100%',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '1rem',
                              fontWeight: 700,
                              color: '#0F172A',
                            }}
                          />
                        </div>
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(idx)}
                          style={{
                            padding: '0.35rem 0.75rem',
                            borderRadius: '6px',
                            border: '1px solid',
                            borderColor: item.isActive ? '#BBF7D0' : '#E2E8F0',
                            backgroundColor: item.isActive ? '#DCFCE7' : '#F1F5F9',
                            color: item.isActive ? '#166534' : '#64748B',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                          }}
                        >
                          {item.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              padding: '1.25rem 1.5rem',
              backgroundColor: '#F8FAFC',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
              Changes take effect immediately across all customer checkout flows and customizer pages.
            </span>

            <button
              type="submit"
              disabled={saving || loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.75rem',
                borderRadius: '8px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
              }}
            >
              <Save size={18} /> {saving ? 'Saving Pricing...' : 'Save All Pricing'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
