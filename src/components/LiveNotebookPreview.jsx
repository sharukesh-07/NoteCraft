import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Layers } from 'lucide-react'

export default function LiveNotebookPreview({
  type = 'ruled',
  productName = 'Ruled Notebook',
  coverType = 'default',
  coverImage = '',
  name = '',
  institution = '',
  logo = '',
  pages = 80,
}) {
  const [viewMode, setViewMode] = useState('cover') // 'cover' | 'pages'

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
        padding: '2.5rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '480px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* View Switcher Tabs (Cover View vs Inner Pages View) */}
      <div
        style={{
          display: 'flex',
          gap: '0.4rem',
          backgroundColor: '#F3F4F6',
          padding: '0.3rem',
          borderRadius: '999px',
          marginBottom: '1.75rem',
          zIndex: 10,
        }}
      >
        <button
          type="button"
          onClick={() => setViewMode('cover')}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '0.35rem 0.9rem',
            borderRadius: '999px',
            border: 'none',
            backgroundColor: viewMode === 'cover' ? '#2563EB' : 'transparent',
            color: viewMode === 'cover' ? '#FFFFFF' : '#6B7280',
            cursor: 'pointer',
            transition: 'all 0.18s ease',
          }}
        >
          Cover Preview
        </button>
        <button
          type="button"
          onClick={() => setViewMode('pages')}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '0.35rem 0.9rem',
            borderRadius: '999px',
            border: 'none',
            backgroundColor: viewMode === 'pages' ? '#2563EB' : 'transparent',
            color: viewMode === 'pages' ? '#FFFFFF' : '#6B7280',
            cursor: 'pointer',
            transition: 'all 0.18s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          <Layers size={13} />
          Inside Pages
        </button>
      </div>

      {/* Main Interactive Notebook Mockup Container */}
      <AnimatePresence mode="wait">
        {viewMode === 'cover' ? (
          <motion.div
            key="cover-view"
            initial={{ rotateY: -15, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 15, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'relative',
              width: '240px',
              height: '330px',
              borderRadius: '6px 12px 12px 6px',
              boxShadow: '0 18px 45px rgba(0,0,0,0.18), 0 4px 12px rgba(0,0,0,0.06)',
              display: 'flex',
              overflow: 'hidden',
              border: '1px solid rgba(0,0,0,0.1)',
            }}
          >
            {/* Notebook Spine */}
            <div
              style={{
                width: '24px',
                backgroundColor: '#1E293B',
                height: '100%',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-around',
                alignItems: 'center',
                padding: '12px 0',
                zIndex: 20,
                boxShadow: 'inset -2px 0 6px rgba(0,0,0,0.4)',
              }}
            >
              {[...Array(11)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#94A3B8',
                    border: '1px solid #475569',
                  }}
                />
              ))}
            </div>

            {/* Notebook Cover Body */}
            <div
              style={{
                flex: 1,
                height: '100%',
                position: 'relative',
                backgroundColor: coverType === 'upload' && coverImage ? '#F1F5F9' : '#1E3A8A',
                backgroundImage:
                  coverType === 'upload' && coverImage
                    ? `url(${coverImage})`
                    : 'linear-gradient(135deg, #1E3A8A 0%, #1E293B 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* If Custom Cover Image is active: Display ONLY the clean photo without ANY text overlays */}
              {coverType === 'upload' && coverImage ? null : (
                /* Default Cover Branding & Safe Region Frame */
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    width: '100%',
                    height: '100%',
                    border: '1px dashed rgba(255,255,255,0.25)',
                    borderRadius: '8px',
                    padding: '1.25rem 0.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.85rem',
                    textAlign: 'center',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* 1. Logo (in Default Mode if custom logo added) */}
                  {logo ? (
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        maxHeight: '60px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      }}
                    >
                      <img
                        src={logo}
                        alt="College Logo"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '100%',
                          objectFit: 'contain',
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        backgroundColor: 'rgba(96,165,250,0.2)',
                        border: '1px solid rgba(147,197,253,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <BookOpen size={20} color="#93C5FD" />
                    </div>
                  )}

                  {/* 2. Institution / School Name */}
                  {institution ? (
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        color: '#93C5FD',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        wordBreak: 'break-word',
                        maxWidth: '100%',
                        lineHeight: 1.3,
                        textShadow: '0 1px 3px rgba(0,0,0,0.6)',
                      }}
                    >
                      {institution}
                    </span>
                  ) : null}

                  {/* 3. Customer Name */}
                  {name ? (
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 800,
                        fontSize: name.length > 20 ? '0.9rem' : '1.05rem',
                        color: '#FFFFFF',
                        letterSpacing: '-0.01em',
                        wordBreak: 'break-word',
                        maxWidth: '100%',
                        lineHeight: 1.3,
                        textShadow: '0 2px 4px rgba(0,0,0,0.7)',
                      }}
                    >
                      {name}
                    </span>
                  ) : (
                    !institution &&
                    !logo && (
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: '#FFFFFF',
                        }}
                      >
                        {productName}
                      </span>
                    )
                  )}

                  {/* 4. Page Count Footer Tag */}
                  <div
                    style={{
                      marginTop: 'auto',
                      backgroundColor: 'rgba(0,0,0,0.35)',
                      padding: '0.25rem 0.65rem',
                      borderRadius: '999px',
                      border: '1px solid rgba(255,255,255,0.15)',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.65rem',
                        fontWeight: 600,
                        color: '#E2E8F0',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {pages} Pages • NoteCraft
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          /* Inner Page Pattern Preview */
          <motion.div
            key="pages-view"
            initial={{ rotateY: 15, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -15, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'relative',
              width: '240px',
              height: '330px',
              borderRadius: '6px 12px 12px 6px',
              boxShadow: '0 18px 45px rgba(0,0,0,0.12)',
              display: 'flex',
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
            }}
          >
            {/* Spine */}
            <div
              style={{
                width: '20px',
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
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#BFDBFE',
                  }}
                />
              ))}
            </div>

            {/* Inner paper pattern */}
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
                    left: '36px',
                    top: 0,
                    bottom: 0,
                    width: '1.5px',
                    backgroundColor: '#FCA5A5',
                  }}
                />
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.6 }}>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    color: '#2563EB',
                  }}
                >
                  NOTECRAFT
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    color: '#6B7280',
                  }}
                >
                  PAGE 1
                </span>
              </div>

              <div style={{ marginTop: 'auto', alignSelf: 'center', opacity: 0.5 }}>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontFamily: 'Inter, sans-serif',
                    color: '#6B7280',
                    textTransform: 'capitalize',
                  }}
                >
                  {type} Page Layout ({pages} Pages)
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Sync Status indicator */}
      <div
        style={{
          marginTop: '1.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.8rem',
          color: '#6B7280',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <div
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: '#16A34A',
          }}
        />
        <span>Live Interactive Preview</span>
      </div>
    </motion.div>
  )
}
