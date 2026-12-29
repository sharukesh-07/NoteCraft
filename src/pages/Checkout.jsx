import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CreditCard,
  Banknote,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ShoppingBag
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { calculateCartSubtotal, getPagePrice } from '../utils/priceCalculator'
import { createOrder } from '../services/orderService'
import {
  loadRazorpayScript,
  createRazorpayOrder,
  verifyRazorpayPayment,
  reportPaymentFailure,
} from '../services/paymentService'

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

function mapBackendOrderToSuccess(orderData) {
  const addr1 = orderData.shippingAddress?.addressLine1 || ''
  const parts = addr1.split(',')
  const houseNo = parts[0]?.trim() || ''
  const street = parts.slice(1).join(',').trim() || ''

  return {
    orderId: orderData.orderNumber,
    customer: orderData.customer,
    address: {
      houseNo: houseNo,
      street: street,
      city: orderData.shippingAddress?.city || '',
      district: '',
      state: orderData.shippingAddress?.state || '',
      pincode: orderData.shippingAddress?.pincode || '',
      type: orderData.shippingAddress?.addressLine2
        ? orderData.shippingAddress.addressLine2.replace('Type: ', '')
        : '',
    },
    items: (orderData.items || []).map((item) => ({
      productId: item.productId,
      productName: item.productName,
      notebookType: item.productType,
      pageCount: item.pages,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.totalPrice,
      coverType: item.customization?.coverType,
      croppedCoverImage: item.customization?.croppedCoverImage,
      croppedLogoImage: item.customization?.croppedLogoImage,
      nameOnCover: item.customization?.customerName || item.customization?.nameOnCover,
      collegeName: item.customization?.collegeName,
    })),
    subtotal: orderData.subtotal,
    deliveryCharge: orderData.shippingCharge || 0,
    discount: 0,
    grandTotal: orderData.totalAmount,
    paymentMethod: orderData.paymentMethod === 'ONLINE' ? 'online' : 'cod',
    paymentStatus: orderData.paymentStatus === 'PAID' ? 'Paid' : 'Pending',
    estimatedDelivery: '3 - 5 Business Days',
  }
}

export default function Checkout() {
  const { cart, clearCart, setLastOrder, addOrder, pagePrices } = useApp()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState('success') // 'success' | 'error'
  const [isProcessing, setIsProcessing] = useState(false)

  // Redirect to cart if empty
  useEffect(() => {
    window.scrollTo(0, 0)
    if (cart.length === 0 && !isProcessing) {
      navigate('/cart', { replace: true })
    }
  }, [cart, navigate, isProcessing])

  // Form states
  const [customer, setCustomer] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
  })

  useEffect(() => {
    if (user) {
      setCustomer((prev) => ({
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }))
    }
  }, [user])

  const [address, setAddress] = useState({
    houseNo: '',
    street: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
    type: 'Home',
  })
  const [paymentMethod, setPaymentMethod] = useState('online') // 'online' | 'cod'

  // Pricing
  const subtotal = calculateCartSubtotal(cart, pagePrices)
  const deliveryCharge = 0
  const discount = 0
  const grandTotal = subtotal + deliveryCharge - discount

  // Toast Helper
  const showToast = (message, type = 'success') => {
    setToastMessage(message)
    setToastType(type)
    setTimeout(() => setToastMessage(''), 4000)
  }

  // Validation
  const validateForm = () => {
    if (customer.name.trim().length < 2) return 'Please enter a valid Full Name.'
    if (!/^[6-9]\d{9}$/.test(customer.phone)) return 'Please enter a valid 10-digit Indian phone number.'
    if (!/^\S+@\S+\.\S+$/.test(customer.email)) return 'Please enter a valid email address.'

    if (!address.houseNo.trim()) return 'Please enter House/Door No.'
    if (!address.street.trim()) return 'Please enter Street/Area.'
    if (!address.city.trim()) return 'Please enter City.'
    if (!address.district.trim()) return 'Please enter District.'
    if (!address.state.trim()) return 'Please enter State.'
    if (!/^\d{6}$/.test(address.pincode)) return 'Please enter a valid 6-digit Pincode.'

    return null
  }

  const handlePlaceOrder = async () => {
    const errorMsg = validateForm()
    if (errorMsg) {
      showToast(errorMsg, 'error')
      return
    }

    if (cart.length === 0) return

    setIsProcessing(true)

    // Map shipping address based on backend schema
    const backendAddress = {
      fullName: customer.name,
      phone: customer.phone,
      addressLine1: `${address.houseNo}, ${address.street}`,
      addressLine2: address.type ? `Type: ${address.type}` : '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    }

    // Map items based on backend schema
    const backendItems = cart.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      pages: item.pageCount,
      notebookType: item.notebookType,
      customization: {
        coverType: item.coverType,
        croppedCoverImage: item.croppedCoverImage,
        croppedLogoImage: item.croppedLogoImage,
        nameOnCover: item.nameOnCover,
        collegeName: item.collegeName,
      },
    }))

    const orderPayload = {
      customer,
      shippingAddress: backendAddress,
      items: backendItems,
      paymentMethod: paymentMethod === 'online' ? 'ONLINE' : 'COD',
    }

    try {
      // Step 1: Create Order in MongoDB
      const response = await createOrder(orderPayload)

      if (!response.success || !response.data) {
        showToast(response.message || 'Failed to place order. Please try again.', 'error')
        setIsProcessing(false)
        return
      }

      const createdOrder = response.data

      // Step 2A: Handle Cash on Delivery (COD)
      if (paymentMethod === 'cod') {
        showToast('Order placed successfully!', 'success')
        const finalizedOrder = mapBackendOrderToSuccess(createdOrder)
        setLastOrder(finalizedOrder)
        addOrder(finalizedOrder)
        clearCart()

        setTimeout(() => {
          navigate('/order-success')
        }, 1200)
        return
      }

      // Step 2B: Handle Online Payment with Razorpay
      const isSdkLoaded = await loadRazorpayScript()
      if (!isSdkLoaded) {
        showToast(
          'Unable to load Razorpay payment gateway. Please check your internet connection.',
          'error'
        )
        await reportPaymentFailure(createdOrder._id, { reason: 'SDK_LOAD_FAILED' })
        setIsProcessing(false)
        return
      }

      const rzpOrderRes = await createRazorpayOrder(createdOrder._id)
      if (!rzpOrderRes.success || !rzpOrderRes.razorpayOrderId) {
        showToast(
          rzpOrderRes.message || 'Unable to initiate online payment. Please try COD or try again.',
          'error'
        )
        await reportPaymentFailure(createdOrder._id, { reason: rzpOrderRes.message })
        setIsProcessing(false)
        return
      }

      const rzpOptions = {
        key: rzpOrderRes.keyId,
        amount: rzpOrderRes.amount,
        currency: rzpOrderRes.currency || 'INR',
        name: 'NoteCraft',
        description: `Notebook Order #${createdOrder.orderNumber}`,
        order_id: rzpOrderRes.razorpayOrderId,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone,
        },
        theme: {
          color: '#2563EB',
        },
        modal: {
          ondismiss: async function () {
            showToast('Payment window closed. Order was not completed.', 'error')
            await reportPaymentFailure(createdOrder._id, { reason: 'USER_DISMISSED' })
            setIsProcessing(false)
          },
        },
        handler: async function (paymentResponse) {
          try {
            const verifyRes = await verifyRazorpayPayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
              orderId: createdOrder._id,
            })

            if (verifyRes.success && verifyRes.data) {
              showToast('Payment successful! Order confirmed.', 'success')
              const finalizedOrder = mapBackendOrderToSuccess(verifyRes.data)
              setLastOrder(finalizedOrder)
              addOrder(finalizedOrder)
              clearCart()

              setTimeout(() => {
                navigate('/order-success')
              }, 1000)
            } else {
              showToast(
                verifyRes.message || 'Payment verification failed. Please contact support.',
                'error'
              )
              setIsProcessing(false)
            }
          } catch (verifyErr) {
            console.error('Verification exception:', verifyErr)
            showToast('Payment verification failed due to network error.', 'error')
            setIsProcessing(false)
          }
        },
      }

      const rzpInstance = new window.Razorpay(rzpOptions)
      rzpInstance.on('payment.failed', async function (failureResponse) {
        console.error('Razorpay payment failed:', failureResponse.error)
        showToast(
          failureResponse.error?.description || 'Payment failed. Please try again.',
          'error'
        )
        await reportPaymentFailure(createdOrder._id, failureResponse.error)
        setIsProcessing(false)
      })

      rzpInstance.open()
    } catch (error) {
      console.error('Order creation error:', error)
      showToast('A network error occurred. Please try again.', 'error')
      setIsProcessing(false)
    }
  }

  // Common Input Style
  const inputStyle = {
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontFamily: 'Inter, sans-serif',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  }
  const handleFocus = (e) => e.target.style.borderColor = '#2563EB'
  const handleBlur = (e) => e.target.style.borderColor = '#D1D5DB'

  // Section Card Style
  const sectionStyle = {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E5E7EB',
    padding: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
    marginBottom: '1.5rem',
  }

  const sectionHeaderStyle = {
    fontFamily: 'Inter, sans-serif',
    fontWeight: 700,
    fontSize: '1.05rem',
    color: '#111827',
    margin: '0 0 1rem 0',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  }

  // Protect render if empty cart triggers before redirect
  if (cart.length === 0 && !isProcessing) return null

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
              backgroundColor: toastType === 'error' ? '#EF4444' : '#10B981',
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
            {toastType === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/cart"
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
            <ArrowLeft size={16} /> Back to Cart
          </Link>
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '2rem',
              color: '#111827',
              margin: 0,
              letterSpacing: '-0.03em',
            }}
          >
            Checkout
          </h1>
        </div>

        {/* Layout Grid */}
        <div className="checkout-grid">
          
          {/* LEFT COLUMN: Forms */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            
            {/* 1. Customer Details */}
            <div style={sectionStyle}>
              <h2 style={sectionHeaderStyle}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>1</div>
                Customer Details
              </h2>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr' }}>
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={customer.name}
                  onChange={e => setCustomer({ ...customer, name: e.target.value })}
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  disabled={isProcessing}
                />
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                  <input
                    type="tel"
                    placeholder="Phone Number *"
                    value={customer.phone}
                    onChange={e => setCustomer({ ...customer, phone: e.target.value.replace(/\D/g, '') })}
                    maxLength={10}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={isProcessing}
                  />
                  <input
                    type="email"
                    placeholder="Email Address *"
                    value={customer.email}
                    onChange={e => setCustomer({ ...customer, email: e.target.value })}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={isProcessing}
                  />
                </div>
              </div>
            </div>

            {/* 2. Delivery Address */}
            <div style={sectionStyle}>
              <h2 style={sectionHeaderStyle}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>2</div>
                Delivery Address
              </h2>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr' }}>
                <input
                  type="text"
                  placeholder="House / Door No *"
                  value={address.houseNo}
                  onChange={e => setAddress({ ...address, houseNo: e.target.value })}
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  disabled={isProcessing}
                />
                <input
                  type="text"
                  placeholder="Street / Area *"
                  value={address.street}
                  onChange={e => setAddress({ ...address, street: e.target.value })}
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  disabled={isProcessing}
                />
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                  <input
                    type="text"
                    placeholder="City *"
                    value={address.city}
                    onChange={e => setAddress({ ...address, city: e.target.value })}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={isProcessing}
                  />
                  <input
                    type="text"
                    placeholder="District *"
                    value={address.district}
                    onChange={e => setAddress({ ...address, district: e.target.value })}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={isProcessing}
                  />
                </div>
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                  <input
                    type="text"
                    placeholder="State *"
                    value={address.state}
                    onChange={e => setAddress({ ...address, state: e.target.value })}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={isProcessing}
                  />
                  <input
                    type="text"
                    placeholder="Pincode *"
                    value={address.pincode}
                    onChange={e => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })}
                    maxLength={6}
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={isProcessing}
                  />
                </div>

                {/* Optional Address Type */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  {['Home', 'College', 'Other'].map(type => (
                    <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', color: '#374151' }}>
                      <input
                        type="radio"
                        name="addressType"
                        value={type}
                        checked={address.type === type}
                        onChange={e => setAddress({ ...address, type: e.target.value })}
                        disabled={isProcessing}
                        style={{ accentColor: '#2563EB' }}
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Payment Method */}
            <div style={sectionStyle}>
              <h2 style={sectionHeaderStyle}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>3</div>
                Payment Method
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Online Payment Option */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1rem',
                    padding: '1.25rem',
                    border: `2px solid ${paymentMethod === 'online' ? '#2563EB' : '#E5E7EB'}`,
                    borderRadius: '12px',
                    backgroundColor: paymentMethod === 'online' ? '#EFF6FF' : '#FFFFFF',
                    cursor: isProcessing ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="online"
                    checked={paymentMethod === 'online'}
                    onChange={() => setPaymentMethod('online')}
                    disabled={isProcessing}
                    style={{ marginTop: '0.2rem', accentColor: '#2563EB' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <CreditCard size={18} color={paymentMethod === 'online' ? '#2563EB' : '#6B7280'} />
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, color: '#111827', fontSize: '0.95rem' }}>
                        Online Payment
                      </span>
                    </div>
                    <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: '#6B7280', margin: 0 }}>
                      Secure payment powered by Razorpay. Includes UPI, Cards, and Net Banking.
                    </p>
                    <AnimatePresence>
                      {paymentMethod === 'online' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px dashed #BFDBFE', fontSize: '0.8rem', color: '#3B82F6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                             Razorpay payment window will open securely after placing the order.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </label>

                {/* Cash on Delivery Option */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1rem',
                    padding: '1.25rem',
                    border: `2px solid ${paymentMethod === 'cod' ? '#2563EB' : '#E5E7EB'}`,
                    borderRadius: '12px',
                    backgroundColor: paymentMethod === 'cod' ? '#EFF6FF' : '#FFFFFF',
                    cursor: isProcessing ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    disabled={isProcessing}
                    style={{ marginTop: '0.2rem', accentColor: '#2563EB' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <Banknote size={18} color={paymentMethod === 'cod' ? '#2563EB' : '#6B7280'} />
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, color: '#111827', fontSize: '0.95rem' }}>
                        Cash on Delivery
                      </span>
                    </div>
                    <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: '#6B7280', margin: 0 }}>
                      Pay when your personalized notebooks are delivered to your door.
                    </p>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Order Summary */}
          <div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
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
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <ShoppingBag size={16} /> ORDER SUMMARY
              </h2>

              {/* Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem', maxHeight: '40vh', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: '0.85rem' }}>
                    <NotebookThumb
                      coverType={item.coverType}
                      croppedCoverImage={item.croppedCoverImage}
                      type={item.notebookType}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, gap: '0.15rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '0.85rem', color: '#111827', margin: 0 }}>
                          {item.productName}
                        </span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.85rem', color: '#2563EB', whiteSpace: 'nowrap' }}>
                          ₹{item.subtotal}
                        </span>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                        <DetailRow label="Pages" value={item.pageCount ? `${item.pageCount} Pages × ${item.quantity}` : null} />
                        <DetailRow label="Cover" value={item.coverType === 'upload' && item.croppedCoverImage ? 'Custom' : 'Default'} />
                        <DetailRow label="Name" value={item.nameOnCover} />
                        <DetailRow label="College" value={item.collegeName} />
                        <DetailRow label="Logo" value={item.croppedLogoImage ? 'Uploaded' : null} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                  fontSize: '0.85rem',
                  fontFamily: 'Inter, sans-serif',
                  borderTop: '1px solid #E5E7EB',
                  paddingTop: '1.25rem',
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
                <div style={{ height: '1px', backgroundColor: '#E5E7EB', margin: '0.25rem 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0' }}>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#111827' }}>
                    Grand Total
                  </span>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.6rem', color: '#2563EB', letterSpacing: '-0.03em' }}>
                    ₹{grandTotal}
                  </span>
                </div>
              </div>

              {/* Place Order Button */}
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isProcessing}
                style={{
                  marginTop: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  backgroundColor: isProcessing ? '#3B82F6' : '#2563EB',
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1rem',
                  padding: '1rem 1.5rem',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                  transition: 'background-color 0.2s ease',
                  width: '100%',
                }}
              >
                {isProcessing ? (
                  <>
                    <span
                      style={{
                        display: 'inline-block',
                        width: '16px',
                        height: '16px',
                        border: '2px solid rgba(255,255,255,0.4)',
                        borderTopColor: '#FFFFFF',
                        borderRadius: '50%',
                        animation: 'spin 0.7s linear infinite',
                      }}
                    />
                    Processing...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>
              <p style={{ textAlign: 'center', margin: '0.75rem 0 0 0', fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: '#6B7280' }}>
                By placing your order, you agree to NoteCraft's Terms of Service.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 2rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .checkout-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  )
}
