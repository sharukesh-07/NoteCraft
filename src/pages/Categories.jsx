import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Loader2 } from 'lucide-react'
import { getProducts } from '../services/productService'
import { getPagePrice } from '../utils/priceCalculator'

export default function Categories() {
  const [productsList, setProductsList] = useState([])
  const [loading, setLoading] = useState(true)

  // Scroll to top on mount and fetch products
  useEffect(() => {
    window.scrollTo(0, 0)
    let isMounted = true

    async function loadProducts() {
      setLoading(true)
      const result = await getProducts()
      if (!isMounted) return
      if (result.success) {
        setProductsList(result.data)
      }
      setLoading(false)
    }

    loadProducts()
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '3rem 1.25rem 5rem',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '2.5rem',
              color: '#111827',
              margin: '0 0 1rem 0',
              letterSpacing: '-0.04em',
            }}
          >
            Notebook Categories
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1.1rem',
              color: '#6B7280',
              margin: '0 auto',
              maxWidth: '600px',
              lineHeight: 1.6,
            }}
          >
            Choose from our premium collection of sustainably sourced paper types.
            Perfect for students, professionals, and creatives.
          </p>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
            }}
          >
            <Loader2 size={32} style={{ color: '#2563EB', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: '#6B7280', margin: 0 }}>
              Loading categories...
            </p>
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : (
          <div className="categories-grid">
            {productsList.map((product) => {
              const productId = product._id || product.id
              return (
                <div
                  key={productId}
                  className="category-card"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E5E7EB',
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                >
                  {/* Product Image / Pattern fallback */}
                  <div
                    style={{
                      height: '220px',
                      backgroundColor: '#F8FAFC',
                      borderBottom: '1px solid #E5E7EB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '120px',
                          height: '160px',
                          borderRadius: '4px 10px 10px 4px',
                          boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                          display: 'flex',
                          backgroundColor: '#1E293B',
                          backgroundImage: 'linear-gradient(135deg, #1E3A8A 0%, #1E293B 100%)',
                        }}
                      >
                        <div style={{ width: '8px', backgroundColor: '#0F172A', height: '100%' }} />
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <BookOpen size={24} color="rgba(255,255,255,0.4)" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h2
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontSize: '1.25rem',
                        color: '#111827',
                        margin: '0 0 0.5rem 0',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {product.name}
                    </h2>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.95rem',
                        color: '#6B7280',
                        margin: '0 0 1.5rem 0',
                        lineHeight: 1.5,
                        flex: 1,
                      }}
                    >
                      {product.description}
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 'auto',
                      }}
                    >
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#111827' }}>
                        From ₹{product.price || getPagePrice(80) || 25}
                      </span>
                      
                      <Link
                        to={`/product/${productId}/customize`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          padding: '0.6rem 1.25rem',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#DBEAFE')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#EFF6FF')}
                      >
                        Customize <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <style>{`
        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 2rem;
        }
        .category-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.08) !important;
        }
        
        @media (max-width: 768px) {
          .categories-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }
      `}</style>
    </main>
  )
}
