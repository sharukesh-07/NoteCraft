import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ZoomIn, ZoomOut, RotateCcw, RefreshCw, Check } from 'lucide-react'
import { getCroppedImg } from '../utils/cropImage'

/**
 * ImageCropModal — shared crop editor used for both the custom cover and the
 * institution logo.  Pass cropType="logo" for the 1:1 square logo editor, or
 * cropType="cover" (default) for the portrait notebook-cover editor.
 */
export default function ImageCropModal({
  isOpen,
  imageSrc,
  onClose,
  onApplyCrop,
  initialCropState,
  cropType = 'cover', // 'cover' | 'logo'
}) {
  const [crop, setCrop] = useState(initialCropState?.crop || { x: 0, y: 0 })
  const [zoom, setZoom] = useState(initialCropState?.zoom || 1)
  const [rotation, setRotation] = useState(initialCropState?.rotation || 0)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(
    initialCropState?.croppedAreaPixels || null
  )
  const [isProcessing, setIsProcessing] = useState(false)

  const onCropComplete = useCallback((croppedArea, croppedAreaPixelsParam) => {
    setCroppedAreaPixels(croppedAreaPixelsParam)
  }, [])

  const handleReset = () => {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setRotation(0)
  }

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360)
  }

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(3, prev + 0.2))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(1, prev - 0.2))
  }

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return
    setIsProcessing(true)
    try {
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, rotation)
      onApplyCrop({
        croppedImage,
        cropState: { crop, zoom, rotation, croppedAreaPixels },
      })
      onClose()
    } catch (e) {
      console.error('Error cropping image:', e)
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  const isLogo = cropType === 'logo'

  // Aspect ratio: 1:1 for logo, portrait notebook ratio for cover
  const aspectRatio = isLogo ? 1 : 240 / 330

  const title = isLogo ? 'Adjust Your Logo' : 'Adjust Your Cover'
  const subtitle = isLogo
    ? 'Drag, zoom, and rotate to position your logo in the square area.'
    : 'Drag, zoom, and rotate to position your photo on the cover.'

  return (
    <AnimatePresence>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(4px)',
          padding: '1rem',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            width: '100%',
            maxWidth: '540px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh',
          }}
        >
          {/* Modal Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid #E5E7EB',
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  color: '#111827',
                  margin: 0,
                }}
              >
                {title}
              </h2>
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.8rem',
                  color: '#6B7280',
                  margin: '0.2rem 0 0 0',
                }}
              >
                {subtitle}
              </p>
            </div>

            <button
              aria-label="Close crop modal"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#6B7280',
                cursor: 'pointer',
                padding: '0.35rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <X size={20} />
            </button>
          </div>

          {/* Cropper Viewing Canvas Container */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: isLogo ? '300px' : '320px',
              backgroundColor: '#0F172A',
            }}
          >
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspectRatio}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              onCropComplete={onCropComplete}
              showGrid={true}
              style={{
                containerStyle: { width: '100%', height: '100%', backgroundColor: '#0F172A' },
                cropAreaStyle: {
                  border: isLogo ? '2px solid #7C3AED' : '2px solid #2563EB',
                  boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.75)',
                  borderRadius: isLogo ? '8px' : '4px',
                },
              }}
            />
          </div>

          {/* Cropper Toolbar Controls */}
          <div
            style={{
              padding: '1.25rem 1.5rem',
              backgroundColor: '#F8FAFC',
              borderBottom: '1px solid #E5E7EB',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            {/* Zoom Slider & Stepper */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={handleZoomOut}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#374151',
                }}
              >
                <ZoomOut size={16} />
              </button>

              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.05}
                  aria-label="Zoom level"
                  onChange={(e) => setZoom(Number(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: isLogo ? '#7C3AED' : '#2563EB',
                    cursor: 'pointer',
                  }}
                />
              </div>

              <button
                type="button"
                aria-label="Zoom in"
                onClick={handleZoomIn}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#374151',
                }}
              >
                <ZoomIn size={16} />
              </button>
            </div>

            {/* Quick Action Buttons: Rotate & Reset */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={handleRotate}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  padding: '0.45rem 0.9rem',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.825rem',
                  color: '#374151',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} />
                Rotate 90°
              </button>

              <button
                type="button"
                onClick={handleReset}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  padding: '0.45rem 0.9rem',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.825rem',
                  color: '#6B7280',
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={14} />
                Reset
              </button>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div
            style={{
              padding: '1rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              backgroundColor: '#FFFFFF',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                padding: '0.65rem 1.25rem',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: '0.875rem',
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isProcessing}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: isLogo ? '#7C3AED' : '#2563EB',
                border: 'none',
                borderRadius: '10px',
                padding: '0.65rem 1.35rem',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: '0.875rem',
                color: '#FFFFFF',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                opacity: isProcessing ? 0.7 : 1,
                boxShadow: isLogo
                  ? '0 2px 8px rgba(124,58,237,0.3)'
                  : '0 2px 8px rgba(37,99,235,0.3)',
              }}
            >
              <Check size={16} />
              {isProcessing ? 'Processing...' : 'Apply Crop'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
