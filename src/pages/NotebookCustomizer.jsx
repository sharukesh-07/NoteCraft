import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload,
  X,
  Minus,
  Plus,
  ShoppingCart,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Edit2,
  Loader2,
} from 'lucide-react'
import { getProductById } from '../services/productService'
import { availablePageCounts } from '../data/priceSettings'
import { getPagePrice, calculateNotebookPrice } from '../utils/priceCalculator'
import { useApp } from '../context/AppContext'
import LiveNotebookPreview from '../components/LiveNotebookPreview'
import ImageCropModal from '../components/ImageCropModal'

export default function NotebookCustomizer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart, getPagePrice: appGetPagePrice, pagePrices } = useApp()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  // Customization States
  const [selectedCover, setSelectedCover] = useState('default')    // 'default' | 'upload'
  const [rawCoverImage, setRawCoverImage] = useState('')            // original file object URL (for crop editor)
  const [croppedCoverImage, setCroppedCoverImage] = useState('')   // final cropped data URL displayed on preview
  const [cropState, setCropState] = useState(null)                  // { crop, zoom, rotation, croppedAreaPixels }
  const [cropModalOpen, setCropModalOpen] = useState(false)
  const [coverImageError, setCoverImageError] = useState('')

  const [name, setName] = useState('')
  const [institution, setInstitution] = useState('')

  // Logo crop states — fully independent from cover crop
  const [rawLogoImage, setRawLogoImage] = useState('')       // original logo file object URL
  const [croppedLogoImage, setCroppedLogoImage] = useState('') // final cropped logo data URL
  const [logoCropState, setLogoCropState] = useState(null)   // { crop, zoom, rotation, croppedAreaPixels }
  const [logoCropModalOpen, setLogoCropModalOpen] = useState(false)
  const [logoError, setLogoError] = useState('')

  const [selectedPageCount, setSelectedPageCount] = useState(80)
  const [quantity, setQuantity] = useState(1)

  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState('success')   // 'success' | 'error'
  const [cartBtnState, setCartBtnState] = useState('idle') // 'idle' | 'adding' | 'added'

  // Fetch target notebook product by ID from API
  useEffect(() => {
    let isMounted = true
    async function loadProduct() {
      setLoading(true)
      setErrorMsg('')
      const result = await getProductById(id)
      if (!isMounted) return

      if (result.success && result.data) {
        setProduct(result.data)
      } else {
        setErrorMsg(result.message || 'Notebook not found')
      }
      setLoading(false)
    }

    loadProduct()
    return () => {
      isMounted = false
    }
  }, [id])

  // Loading state
  if (loading) {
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
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <Loader2 size={36} style={{ color: '#2563EB', animation: 'spin 1s linear infinite' }} />
          <p style={{ fontFamily: 'Inter, sans-serif', color: '#6B7280', fontSize: '0.95rem', margin: 0 }}>
            Loading customizer...
          </p>
          <style>{`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </main>
    )
  }

  // Fallback for invalid product ID
  if (!product) {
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
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid #E5E7EB',
            padding: '3.5rem 2.5rem',
            maxWidth: '460px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            <AlertCircle size={28} />
          </div>

          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '1.5rem',
              color: '#111827',
              marginBottom: '0.5rem',
            }}
          >
            Notebook Not Found
          </h1>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.95rem',
              color: '#6B7280',
              lineHeight: 1.6,
              marginBottom: '1.75rem',
            }}
          >
            The notebook you&apos;re looking to customize doesn&apos;t exist.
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
              fontSize: '0.925rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '10px',
              textDecoration: 'none',
            }}
          >
            Back to Shop
          </Link>
        </motion.div>
      </main>
    )
  }

  // Calculate pricing — single source of truth via priceCalculator.js / context
  const unitPrice = (appGetPagePrice ? appGetPagePrice(selectedPageCount) : getPagePrice(selectedPageCount)) || 25
  const subtotal = calculateNotebookPrice(selectedPageCount, quantity, pagePrices)
  const printingCharge = 0
  const deliveryCharge = 0
  const grandTotal = subtotal + printingCharge + deliveryCharge

  // Handle Cover Image Upload — open crop modal immediately
  const handleCoverUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset input value so the same file can be re-selected
    e.target.value = ''

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg']
    const maxSize = 5 * 1024 * 1024 // 5MB

    if (!validTypes.includes(file.type)) {
      setCoverImageError('Unsupported format. Please upload a PNG, JPG, or JPEG image.')
      return
    }
    if (file.size > maxSize) {
      setCoverImageError('Image is too large. Please upload a file under 5MB.')
      return
    }

    setCoverImageError('')
    const url = URL.createObjectURL(file)
    setRawCoverImage(url)
    // Open crop modal — do NOT apply the image to preview yet
    setCropModalOpen(true)
  }

  // Called when user clicks "Apply Crop" inside the modal
  const handleApplyCrop = ({ croppedImage, cropState: newCropState }) => {
    setCroppedCoverImage(croppedImage)
    setCropState(newCropState)
    setSelectedCover('upload')
  }

  // Open the crop editor to re-adjust existing crop
  const handleEditCrop = () => {
    setCropModalOpen(true)
  }

  // Cancel the crop modal without applying
  const handleCancelCrop = () => {
    setCropModalOpen(false)
    // If no cropped image yet, close and revert
    if (!croppedCoverImage) {
      setRawCoverImage('')
      setSelectedCover('default')
    }
  }

  const handleRemoveCoverImage = () => {
    setRawCoverImage('')
    setCroppedCoverImage('')
    setCropState(null)
    setCoverImageError('')
    setSelectedCover('default')
  }

  // Handle Logo Upload — opens logo crop modal (independent from cover crop)
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset input value so the same file can be re-selected
    e.target.value = ''

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg']
    const maxSize = 5 * 1024 * 1024 // 5MB

    if (!validTypes.includes(file.type)) {
      setLogoError('Unsupported format. Please upload a PNG, JPG, or JPEG image.')
      return
    }
    if (file.size > maxSize) {
      setLogoError('Logo file is too large. Please upload a file under 5MB.')
      return
    }

    setLogoError('')
    const url = URL.createObjectURL(file)
    setRawLogoImage(url)
    // Open the logo crop modal — do NOT apply the image to preview yet
    setLogoCropModalOpen(true)
  }

  // Called when user clicks "Apply Crop" inside the logo crop modal
  const handleApplyLogoCrop = ({ croppedImage, cropState: newCropState }) => {
    setCroppedLogoImage(croppedImage)
    setLogoCropState(newCropState)
  }

  // Reopen the logo crop editor with the existing raw logo
  const handleEditLogoCrop = () => {
    setLogoCropModalOpen(true)
  }

  // Cancel the logo crop modal without applying
  const handleCancelLogoCrop = () => {
    setLogoCropModalOpen(false)
    // If no cropped logo yet, revert raw source too
    if (!croppedLogoImage) {
      setRawLogoImage('')
    }
  }

  // Remove the logo only — does NOT touch cover crop state
  const handleRemoveLogo = () => {
    setRawLogoImage('')
    setCroppedLogoImage('')
    setLogoCropState(null)
    setLogoError('')
  }

  // Show a toast and auto-dismiss after 3 s
  const showToast = (message, type = 'success') => {
    setToastMessage(message)
    setToastType(type)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Add customized item to cart — with validation and button state management
  const handleAddToCart = () => {
    // --- Validation ---
    if (!product) {
      showToast('Notebook product not found.', 'error')
      return
    }
    if (!selectedPageCount || unitPrice === 0) {
      showToast('Please select a valid page count.', 'error')
      return
    }
    if (quantity < 1) {
      showToast('Quantity must be at least 1.', 'error')
      return
    }

    // --- Guard against double-clicks ---
    if (cartBtnState !== 'idle') return

    setCartBtnState('adding')

    const productId = product._id || product.id
    const cartItem = {
      id: `nc-${productId}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      productId,
      productName: product.name,
      notebookType: product.type,
      pageCount: selectedPageCount,
      unitPrice,
      quantity,
      subtotal,
      coverType: selectedCover,
      croppedCoverImage: selectedCover === 'upload' ? croppedCoverImage : null,
      croppedLogoImage: croppedLogoImage || null,
      nameOnCover: name,
      collegeName: institution,
    }

    // Small artificial delay so the user sees the "Adding..." state
    setTimeout(() => {
      addToCart(cartItem)
      setCartBtnState('added')
      showToast('Notebook added to cart')
      // Reset button back to idle after 2 s
      setTimeout(() => setCartBtnState('idle'), 2000)
    }, 400)
  }

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2.5rem 1.25rem 5rem',
      }}
    >
      {/* Toast Feedback Notification */}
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
            {toastType === 'error'
              ? <AlertCircle size={18} />
              : <CheckCircle2 size={18} />}
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
            fontFamily: 'Inter, sans-serif',
            color: '#6B7280',
            marginBottom: '2.5rem',
          }}
        >
          <Link to="/" style={{ color: '#6B7280', textDecoration: 'none' }}>
            Home
          </Link>
          <ChevronRight size={14} color="#9CA3AF" />
          <Link to="/shop" style={{ color: '#6B7280', textDecoration: 'none' }}>
            Shop
          </Link>
          <ChevronRight size={14} color="#9CA3AF" />
          <Link to={`/product/${product._id || product.id}`} style={{ color: '#6B7280', textDecoration: 'none' }}>
            {product.name}
          </Link>
          <ChevronRight size={14} color="#9CA3AF" />
          <span style={{ color: '#111827', fontWeight: 600 }}>Customizer</span>
        </nav>

        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.75rem, 3.2vw, 2.35rem)',
              color: '#111827',
              letterSpacing: '-0.025em',
              margin: '0 0 0.5rem 0',
            }}
          >
            Customize Your {product.name}
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.975rem',
              color: '#6B7280',
              margin: 0,
            }}
          >
            Personalize your cover design, title, institution details, and page count.
          </p>
        </div>

        {/* Customizer Main 2-Column Grid */}
        <div
          className="customizer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.1fr',
            gap: '3.5rem',
            alignItems: 'start',
          }}
        >
          {/* LEFT: Live Interactive Preview */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <LiveNotebookPreview
              type={product.type}
              productName={product.name}
              coverType={selectedCover}
              coverImage={croppedCoverImage}
              name={name}
              institution={institution}
              logo={croppedLogoImage}
              pages={selectedPageCount}
            />
          </div>

          {/* RIGHT: Customization Controls Panel */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2rem',
            }}
          >
            {/* 1. Cover Selection & Upload Area */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              }}
            >
              <h2
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#111827',
                  margin: '0 0 1rem 0',
                }}
              >
                1. Cover Style
              </h2>

              {/* Options Radio */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCover('default')
                  }}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '12px',
                    border: selectedCover === 'default' ? '2px solid #2563EB' : '1px solid #E5E7EB',
                    backgroundColor: selectedCover === 'default' ? '#EFF6FF' : '#FFFFFF',
                    color: selectedCover === 'default' ? '#2563EB' : '#374151',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                  }}
                >
                  Default Cover
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCover('upload')
                  }}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '12px',
                    border: selectedCover === 'upload' ? '2px solid #2563EB' : '1px solid #E5E7EB',
                    backgroundColor: selectedCover === 'upload' ? '#EFF6FF' : '#FFFFFF',
                    color: selectedCover === 'upload' ? '#2563EB' : '#374151',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                  }}
                >
                  Upload My Cover
                </button>
              </div>

              {/* Upload Dropzone / Cropped Image Card UI */}
              <div style={{ marginTop: '1rem' }}>
                {/* Case 1: No image uploaded yet — show dropzone */}
                {!croppedCoverImage && (
                  <label
                    htmlFor="cover-upload-input"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px dashed #BFDBFE',
                      borderRadius: '14px',
                      backgroundColor: '#F8FAFC',
                      padding: '2rem 1rem',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'border-color 0.2s ease, background-color 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#2563EB'
                      e.currentTarget.style.backgroundColor = '#EFF6FF'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#BFDBFE'
                      e.currentTarget.style.backgroundColor = '#F8FAFC'
                    }}
                  >
                    <Upload size={28} color="#2563EB" style={{ marginBottom: '0.6rem' }} />
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        color: '#111827',
                        marginBottom: '0.2rem',
                      }}
                    >
                      Upload Cover Image
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.8rem',
                        color: '#6B7280',
                      }}
                    >
                      Click to browse &bull; PNG, JPG under 5MB
                    </span>

                    <input
                      id="cover-upload-input"
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handleCoverUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}

                {/* Case 2: Image cropped and applied — show success card */}
                {croppedCoverImage && (
                  <div
                    style={{
                      borderRadius: '14px',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Cropped image thumbnail */}
                    <div
                      style={{
                        width: '100%',
                        height: '120px',
                        overflow: 'hidden',
                        position: 'relative',
                      }}
                    >
                      <img
                        src={croppedCoverImage}
                        alt="Custom cover preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '0.5rem',
                          right: '0.5rem',
                          backgroundColor: '#10B981',
                          color: '#FFFFFF',
                          fontSize: '0.7rem',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 700,
                          padding: '0.2rem 0.55rem',
                          borderRadius: '999px',
                          letterSpacing: '0.04em',
                        }}
                      >
                        ✓ Cropped
                      </div>
                    </div>

                    {/* Action Row */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.85rem 1rem',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          color: '#1E4ED8',
                        }}
                      >
                        Custom cover uploaded
                      </span>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {/* Edit Crop Button */}
                        <button
                          type="button"
                          onClick={handleEditCrop}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            backgroundColor: '#FFFFFF',
                            color: '#2563EB',
                            border: '1px solid #BFDBFE',
                            borderRadius: '8px',
                            padding: '0.35rem 0.75rem',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                          }}
                        >
                          <Edit2 size={13} />
                          Edit Crop
                        </button>

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={handleRemoveCoverImage}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            backgroundColor: '#FFFFFF',
                            color: '#EF4444',
                            border: '1px solid #FCA5A5',
                            borderRadius: '8px',
                            padding: '0.35rem 0.75rem',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={13} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Validation Error Message */}
                {coverImageError && (
                  <p
                    style={{
                      color: '#EF4444',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.825rem',
                      margin: '0.5rem 0 0 0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    ⚠ {coverImageError}
                  </p>
                )}
              </div>
            </div>

            {/* 2. Text Personalization (Name & Institution) */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}
            >
              <h2
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#111827',
                  margin: 0,
                }}
              >
                2. Text Personalization
              </h2>

              {/* Info Banner: text not overlaid on custom photo cover */}
              {selectedCover === 'upload' && croppedCoverImage && (
                <div
                  style={{
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    borderRadius: '10px',
                    padding: '0.75rem 1rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                  }}
                >
                  <span style={{ fontSize: '1rem', lineHeight: 1 }}>ℹ️</span>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.8rem',
                      color: '#92400E',
                      lineHeight: 1.5,
                    }}
                  >
                    <strong>Custom photo mode:</strong> Name and institution are saved with your order but <em>not printed over your uploaded photo</em>. Your image will appear as a clean cover.
                  </span>
                </div>
              )}

              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.4rem',
                  }}
                >
                  <label
                    htmlFor="custom-name-input"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      color: '#374151',
                    }}
                  >
                    Name on Cover
                  </label>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.75rem',
                      color: name.length >= 30 ? '#EF4444' : '#9CA3AF',
                    }}
                  >
                    {name.length} / 30
                  </span>
                </div>

                <input
                  id="custom-name-input"
                  type="text"
                  maxLength={30}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    fontSize: '0.925rem',
                    fontFamily: 'Inter, sans-serif',
                    color: '#111827',
                    backgroundColor: '#FAFAFA',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.18s ease',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E5E7EB')}
                />
              </div>

              {/* College / School Name Input */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.4rem',
                  }}
                >
                  <label
                    htmlFor="custom-institution-input"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      color: '#374151',
                    }}
                  >
                    College / School Name
                  </label>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.75rem',
                      color: institution.length >= 40 ? '#EF4444' : '#9CA3AF',
                    }}
                  >
                    {institution.length} / 40
                  </span>
                </div>

                <input
                  id="custom-institution-input"
                  type="text"
                  maxLength={40}
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Enter college or school name"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    fontSize: '0.925rem',
                    fontFamily: 'Inter, sans-serif',
                    color: '#111827',
                    backgroundColor: '#FAFAFA',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.18s ease',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E5E7EB')}
                />
              </div>
            </div>

            {/* 3. College Logo Upload */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              }}
            >
              <h2
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#111827',
                  margin: '0 0 1rem 0',
                }}
              >
                3. College / Institution Logo
              </h2>

              {/* Case 1: No logo yet — show Upload button */}
              {!croppedLogoImage && (
                <div>
                  <label
                    htmlFor="logo-upload-input"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      backgroundColor: '#F5F3FF',
                      color: '#7C3AED',
                      border: '1px solid #DDD6FE',
                      borderRadius: '10px',
                      padding: '0.65rem 1.25rem',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                      transition: 'all 0.18s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#EDE9FE'
                      e.currentTarget.style.borderColor = '#7C3AED'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#F5F3FF'
                      e.currentTarget.style.borderColor = '#DDD6FE'
                    }}
                  >
                    <ImageIcon size={16} />
                    Upload Logo
                    <input
                      id="logo-upload-input"
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handleLogoUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.78rem',
                      color: '#9CA3AF',
                      marginTop: '0.4rem',
                    }}
                  >
                    PNG, JPG, JPEG · Max 5MB · Square crop applied
                  </span>
                </div>
              )}

              {/* Case 2: Logo cropped and applied — show thumbnail + actions */}
              {croppedLogoImage && (
                <div
                  style={{
                    borderRadius: '14px',
                    backgroundColor: '#F5F3FF',
                    border: '1px solid #DDD6FE',
                    overflow: 'hidden',
                  }}
                >
                  {/* Logo thumbnail row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      padding: '0.9rem 1rem',
                    }}
                  >
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: '2px solid #C4B5FD',
                        backgroundColor: '#FFFFFF',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <img
                        src={croppedLogoImage}
                        alt="Cropped logo thumbnail"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          marginBottom: '0.15rem',
                        }}
                      >
                        <span
                          style={{
                            backgroundColor: '#7C3AED',
                            color: '#FFFFFF',
                            fontSize: '0.65rem',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 700,
                            padding: '0.15rem 0.45rem',
                            borderRadius: '999px',
                            letterSpacing: '0.04em',
                          }}
                        >
                          ✓ Cropped
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          color: '#5B21B6',
                        }}
                      >
                        Logo uploaded
                      </span>
                    </div>
                  </div>

                  {/* Action Row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '0.5rem',
                      padding: '0.6rem 1rem',
                      borderTop: '1px solid #DDD6FE',
                      backgroundColor: '#EDE9FE',
                    }}
                  >
                    {/* Edit Crop Button */}
                    <button
                      type="button"
                      onClick={handleEditLogoCrop}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        backgroundColor: '#FFFFFF',
                        color: '#7C3AED',
                        border: '1px solid #C4B5FD',
                        borderRadius: '8px',
                        padding: '0.35rem 0.75rem',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      <Edit2 size={13} />
                      Edit Crop
                    </button>

                    {/* Remove Button */}
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        backgroundColor: '#FFFFFF',
                        color: '#EF4444',
                        border: '1px solid #FCA5A5',
                        borderRadius: '8px',
                        padding: '0.35rem 0.75rem',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={13} />
                      Remove
                    </button>
                  </div>
                </div>
              )}

              {/* Validation Error */}
              {logoError && (
                <p
                  style={{
                    color: '#EF4444',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.825rem',
                    margin: '0.5rem 0 0 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  ⚠ {logoError}
                </p>
              )}
            </div>

            {/* 4. Page Count & Quantity */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}
            >
              <h2
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: '#111827',
                  margin: 0,
                }}
              >
                4. Specifications
              </h2>

              {/* Page Count Options */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: '#374151',
                    marginBottom: '0.6rem',
                  }}
                >
                  Page Count
                </label>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '0.5rem',
                  }}
                >
                  {availablePageCounts.map((count) => {
                    const pPrice = (appGetPagePrice ? appGetPagePrice(count) : getPagePrice(count)) || 25
                    const isSelected = selectedPageCount === count
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setSelectedPageCount(count)}
                        style={{
                          padding: '0.65rem 0.4rem',
                          borderRadius: '10px',
                          border: isSelected ? '2px solid #2563EB' : '1px solid #E5E7EB',
                          backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                          textAlign: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        <span
                          style={{
                            display: 'block',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: isSelected ? 700 : 500,
                            fontSize: '0.85rem',
                            color: isSelected ? '#2563EB' : '#111827',
                          }}
                        >
                          {count}P
                        </span>
                        <span
                          style={{
                            display: 'block',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            color: isSelected ? '#2563EB' : '#6B7280',
                          }}
                        >
                          ₹{pPrice}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: '#374151',
                    marginBottom: '0.6rem',
                  }}
                >
                  Quantity
                </label>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    backgroundColor: '#FAFAFA',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    padding: '0.25rem',
                  }}
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={quantity <= 1}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: quantity <= 1 ? '#F3F4F6' : '#EFF6FF',
                      color: quantity <= 1 ? '#9CA3AF' : '#2563EB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <Minus size={15} />
                  </button>

                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      color: '#111827',
                      minWidth: '40px',
                      textAlign: 'center',
                    }}
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((prev) => Math.min(99, prev + 1))}
                    disabled={quantity >= 99}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: quantity >= 99 ? '#F3F4F6' : '#EFF6FF',
                      color: quantity >= 99 ? '#9CA3AF' : '#2563EB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: quantity >= 99 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* 5. Price Summary & Add to Cart */}
            <div
              id="price-summary-card"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E5E7EB',
                padding: '1.5rem',
                boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0',
              }}
            >
              {/* Card header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    backgroundColor: '#EFF6FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShoppingCart size={15} color="#2563EB" />
                </div>
                <h2
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '1.05rem',
                    color: '#111827',
                    margin: 0,
                    letterSpacing: '-0.01em',
                  }}
                >
                  Price Summary
                </h2>
              </div>

              {/* Notebook identity */}
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: '10px',
                  padding: '0.75rem 1rem',
                  marginBottom: '1rem',
                  border: '1px solid #F1F5F9',
                }}
              >
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    color: '#111827',
                    margin: '0 0 0.15rem 0',
                  }}
                >
                  {product.name}
                </p>
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.825rem',
                    color: '#6B7280',
                    margin: 0,
                  }}
                >
                  {selectedPageCount} Pages
                </p>
              </div>

              {/* Line items */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.6rem',
                  fontSize: '0.875rem',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {/* Base price row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
                  <span>Base Price</span>
                  <span style={{ fontWeight: 600, color: '#374151' }}>₹{unitPrice}</span>
                </div>

                {/* Quantity row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
                  <span>Quantity</span>
                  <span style={{ fontWeight: 600, color: '#374151' }}>× {quantity}</span>
                </div>

                {/* Divider */}
                <div
                  style={{
                    height: '1px',
                    background: 'linear-gradient(90deg, #E5E7EB 0%, #F3F4F6 100%)',
                    margin: '0.15rem 0',
                  }}
                />

                {/* Subtotal */}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600, color: '#111827' }}>Subtotal</span>
                  <span style={{ fontWeight: 700, color: '#111827' }}>₹{subtotal}</span>
                </div>

                {/* Printing charge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9CA3AF' }}>
                  <span>Printing Charge</span>
                  <span>₹{printingCharge}</span>
                </div>

                {/* Delivery charge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9CA3AF' }}>
                  <span>Delivery Charge</span>
                  <span>₹{deliveryCharge}</span>
                </div>

                {/* Grand total divider */}
                <div
                  style={{
                    height: '2px',
                    background: 'linear-gradient(90deg, #2563EB22 0%, #2563EB44 50%, #2563EB22 100%)',
                    borderRadius: '1px',
                    margin: '0.2rem 0',
                  }}
                />

                {/* Grand total */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '1rem',
                      color: '#111827',
                    }}
                  >
                    Grand Total
                  </span>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 800,
                      fontSize: '1.75rem',
                      color: '#2563EB',
                      letterSpacing: '-0.03em',
                    }}
                  >
                    ₹{grandTotal}
                  </span>
                </div>
              </div>

              {/* Per-unit note */}
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.75rem',
                  color: '#9CA3AF',
                  margin: '0.1rem 0 1.25rem 0',
                  textAlign: 'right',
                }}
              >
                ₹{unitPrice} per notebook × {quantity}
              </p>

              {/* Add to Cart Button */}
              <button
                id="add-to-cart-btn"
                type="button"
                onClick={handleAddToCart}
                disabled={cartBtnState !== 'idle'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  backgroundColor:
                    cartBtnState === 'added' ? '#10B981'
                    : cartBtnState === 'adding' ? '#3B82F6'
                    : '#2563EB',
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1rem',
                  padding: '1rem 1.5rem',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: cartBtnState !== 'idle' ? 'not-allowed' : 'pointer',
                  boxShadow:
                    cartBtnState === 'added'
                      ? '0 4px 16px rgba(16,185,129,0.35)'
                      : '0 4px 16px rgba(37,99,235,0.35)',
                  transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
                  width: '100%',
                  letterSpacing: '0.01em',
                }}
              >
                {cartBtnState === 'adding' ? (
                  <>
                    <span
                      style={{
                        display: 'inline-block',
                        width: '16px',
                        height: '16px',
                        border: '2px solid rgba(255,255,255,0.4)',
                        borderTopColor: '#FFFFFF',
                        borderRadius: '50%',
                        animation: 'nc-spin 0.7s linear infinite',
                      }}
                    />
                    Adding...
                  </>
                ) : cartBtnState === 'added' ? (
                  <>
                    <CheckCircle2 size={19} />
                    ✓ Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart size={19} />
                    Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid & Mobile Layout CSS */}
      <style>{`
        @media (max-width: 900px) {
          .customizer-grid {
            grid-template-columns: 1fr !important;
            gap: 2.5rem !important;
          }
        }
        @media (max-width: 600px) {
          .reactEasyCrop_Container {
            height: 240px !important;
          }
          /* add bottom padding so sticky bar doesn't overlap content */
          main {
            padding-bottom: 90px !important;
          }
        }
        @keyframes nc-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Mobile-only sticky bottom purchase bar */}
      <div className="nc-sticky-bar">
        <style>{`
          .nc-sticky-bar {
            display: none;
          }
          @media (max-width: 900px) {
            .nc-sticky-bar {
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
        <div>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: '#6B7280', margin: 0 }}>
            Grand Total
          </p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#2563EB', margin: 0, letterSpacing: '-0.03em' }}>
            ₹{grandTotal}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={cartBtnState !== 'idle'}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            backgroundColor:
              cartBtnState === 'added' ? '#10B981'
              : cartBtnState === 'adding' ? '#3B82F6'
              : '#2563EB',
            color: '#FFFFFF',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 700,
            fontSize: '0.95rem',
            padding: '0.8rem 1rem',
            borderRadius: '10px',
            border: 'none',
            cursor: cartBtnState !== 'idle' ? 'not-allowed' : 'pointer',
            boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
          }}
        >
          {cartBtnState === 'adding' ? 'Adding...' : cartBtnState === 'added' ? '✓ Added!' : <><ShoppingCart size={16} /> Add to Cart</>}
        </button>
      </div>

      {/* Cover Crop Modal */}
      {cropModalOpen && rawCoverImage && (
        <ImageCropModal
          isOpen={cropModalOpen}
          imageSrc={rawCoverImage}
          onClose={handleCancelCrop}
          onApplyCrop={handleApplyCrop}
          initialCropState={cropState}
          cropType="cover"
        />
      )}

      {/* Logo Crop Modal — completely independent from cover crop */}
      {logoCropModalOpen && rawLogoImage && (
        <ImageCropModal
          isOpen={logoCropModalOpen}
          imageSrc={rawLogoImage}
          onClose={handleCancelLogoCrop}
          onApplyCrop={handleApplyLogoCrop}
          initialCropState={logoCropState}
          cropType="logo"
        />
      )}
    </main>
  )
}
