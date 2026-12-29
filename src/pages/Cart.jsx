import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { useApp } from '../context/AppContext'
import CartItem from '../components/CartItem'
import CartSummary from '../components/CartSummary'
import { calculateCartSubtotal } from '../utils/priceCalculator'

export default function Cart() {
  const { cart, setCart, removeFromCart, cartTotalQty } = useApp()
  const navigate = useNavigate()

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Handle quantity changes from CartItem
  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) return
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === itemId
          ? { ...item, quantity: newQuantity }
          : item
      )
    )
  }

  // Handle item removal from CartItem
  const handleRemoveItem = (itemId) => {
    removeFromCart(itemId)
  }

  // Format cart count text
  const itemCountText = cartTotalQty === 1 ? '1 item' : `${cartTotalQty} items`

  // ── Empty State ────────────────────────────────────────────────────────
  if (cart.length === 0) {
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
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
              backgroundColor: '#EFF6FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
            }}
          >
            <ShoppingBag size={36} color="#2563EB" />
          </div>
          
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '1.75rem',
              color: '#111827',
              margin: '0 0 0.75rem 0',
              letterSpacing: '-0.02em',
            }}
          >
            Your Cart is Empty
          </h1>
          
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              margin: '0 0 2rem 0',
              lineHeight: 1.5,
            }}
          >
            Looks like you haven't added any personalized notebooks yet. Start creating yours today!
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
              fontSize: '1rem',
              padding: '0.9rem 2rem',
              borderRadius: '12px',
              boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
          >
            Explore Notebooks
          </Link>
        </motion.div>
      </main>
    )
  }

  // ── Populated Cart State ───────────────────────────────────────────────
  const grandTotal = calculateCartSubtotal(cart)

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2.5rem 1.25rem 6rem', // extra bottom padding for mobile sticky bar
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* Cart Header */}
        <div style={{ marginBottom: '2rem' }}>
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
            Your Cart
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              margin: 0,
            }}
          >
            Review your personalized notebooks before checkout. ({itemCountText})
          </p>
        </div>

        {/* Two Column Layout Grid */}
        <div className="cart-grid">
          {/* Left Column: Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onQuantityChange={handleQuantityChange}
                  onRemove={handleRemoveItem}
                />
              ))}
            </AnimatePresence>
            
            {/* Continue Shopping Link (Desktop under items, mobile under summary) */}
            <div className="continue-shopping-desktop" style={{ marginTop: '1rem' }}>
              <Link
                to="/shop"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: '#2563EB',
                  textDecoration: 'none',
                }}
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Right Column: Summary */}
          <div>
            <CartSummary items={cart} />
            
            {/* Continue Shopping Link for Mobile (appears below summary on small screens) */}
            <div className="continue-shopping-mobile">
              <Link
                to="/shop"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: '#2563EB',
                  textDecoration: 'none',
                  marginTop: '1.5rem',
                  justifyContent: 'center',
                  width: '100%',
                }}
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Grid & Mobile Layout CSS */}
      <style>{`
        .cart-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 2rem;
          align-items: start;
        }
        .continue-shopping-mobile {
          display: none;
        }
        .cart-sticky-bar {
          display: none;
        }

        @media (max-width: 900px) {
          .cart-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
        }

        @media (max-width: 768px) {
          .continue-shopping-desktop {
            display: none !important;
          }
          .continue-shopping-mobile {
            display: flex;
          }
          
          /* Show sticky bar on mobile */
          .cart-sticky-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 50;
            background: #FFFFFF;
            border-top: 1px solid #E5E7EB;
            padding: 0.85rem 1.25rem;
            box-shadow: 0 -4px 20px rgba(0,0,0,0.08);
            gap: 1rem;
          }
        }
      `}</style>

      {/* Mobile Sticky Checkout Bar */}
      {cart.length > 0 && (
        <div className="cart-sticky-bar">
          <div>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: '#6B7280', margin: 0 }}>
              Grand Total
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.35rem', color: '#2563EB', margin: 0, letterSpacing: '-0.02em' }}>
              ₹{grandTotal}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '0.95rem',
              padding: '0.8rem 1rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
            }}
          >
            Checkout
          </button>
        </div>
      )}
    </main>
  )
}
