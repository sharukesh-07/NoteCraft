import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'

export default function ProductPreview({ type, coverType = 'default' }) {
  const getPatternStyle = () => {
    switch (type) {
      case 'ruled':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 18px, #BFDBFE 19px)',
        }
      case 'unruled':
        return {
          backgroundColor: '#FFFFFF',
          position: 'relative',
        }
      case '2-line':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, #93C5FD 0px, #93C5FD 1px, transparent 1px, transparent 9px, #93C5FD 9px, #93C5FD 10px, transparent 10px, transparent 26px)',
        }
      case '4-line':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'repeating-linear-gradient(to bottom, #F87171 0px, #F87171 1px, transparent 1px, transparent 6px, #60A5FA 6px, #60A5FA 7px, transparent 7px, transparent 12px, #60A5FA 12px, #60A5FA 13px, transparent 13px, transparent 18px, #F87171 18px, #F87171 19px, transparent 19px, transparent 30px)',
        }
      case 'graph':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'linear-gradient(to right, #BFDBFE 1px, transparent 1px), linear-gradient(to bottom, #BFDBFE 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }
      case 'dot-grid':
        return {
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'radial-gradient(circle, #3B82F6 1.75px, transparent 1.75px)',
          backgroundSize: '18px 18px',
        }
      default:
        return { backgroundColor: '#FFFFFF' }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        border: '1px solid #E5E7EB',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
        padding: '3rem 2rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '440px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background radial highlight */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Notebook Preview Card */}
      <div
        style={{
          position: 'relative',
          width: '230px',
          height: '310px',
          backgroundColor: '#FFFFFF',
          borderRadius: '6px 12px 12px 6px',
          boxShadow: '0 16px 40px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.04)',
          display: 'flex',
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
        }}
      >
        {/* Notebook Spine */}
        <div
          style={{
            width: '22px',
            backgroundColor: '#2563EB',
            height: '100%',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: '12px 0',
          }}
        >
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#BFDBFE',
              }}
            />
          ))}
        </div>

        {/* Paper Sheet Preview */}
        <div
          style={{
            flex: 1,
            height: '100%',
            padding: '1.25rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            ...getPatternStyle(),
          }}
        >
          {(type === 'unruled' || type === 'ruled') && (
            <div
              style={{
                position: 'absolute',
                left: '38px',
                top: 0,
                bottom: 0,
                width: '1.5px',
                backgroundColor: '#FCA5A5',
              }}
            />
          )}

          {/* Watermark / Brand Tag */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', opacity: 0.7 }}>
            <BookOpen size={16} color="#2563EB" />
            <span
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: '0.7rem',
                color: '#2563EB',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              NoteCraft
            </span>
          </div>

          <div style={{ marginTop: 'auto', alignSelf: 'flex-end', opacity: 0.6 }}>
            <span
              style={{
                fontSize: '0.65rem',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                color: '#6B7280',
                textTransform: 'capitalize',
              }}
            >
              {type} Style
            </span>
          </div>
        </div>
      </div>

      {/* Cover Type Badge indicator below preview */}
      <div
        style={{
          marginTop: '2rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          backgroundColor: coverType === 'upload' ? '#EFF6FF' : '#F3F4F6',
          color: coverType === 'upload' ? '#2563EB' : '#4B5563',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 600,
          fontSize: '0.8rem',
          padding: '0.35rem 0.85rem',
          borderRadius: '999px',
          border: coverType === 'upload' ? '1px solid #BFDBFE' : '1px solid #E5E7EB',
        }}
      >
        <span>Cover: {coverType === 'upload' ? 'Custom Upload (Pending)' : 'Default NoteCraft Cover'}</span>
      </div>
    </motion.div>
  )
}
