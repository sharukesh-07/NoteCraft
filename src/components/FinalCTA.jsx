import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Sparkles, PenTool } from 'lucide-react'

// ─── CSS Decorative Notebook Visual for CTA ─────────────────────────────────
function CTANotebookMockup() {
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      {/* Ambient Radial Glow */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.28) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Notebook Container */}
      <div
        style={{
          position: 'relative',
          width: '220px',
          height: '290px',
          transform: 'rotate(-4deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Stacked Pages */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${i * 0.7}px`,
              left: `${(4 - i) * 1.5}px`,
              width: '218px',
              height: `${290 - i * 1.2}px`,
              backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF6FF',
              borderRadius: '2px 8px 8px 2px',
              zIndex: i,
            }}
          />
        ))}

        {/* Notebook Cover */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '220px',
            height: '290px',
            backgroundColor: '#1E3A8A',
            borderRadius: '4px 10px 10px 4px',
            zIndex: 10,
            overflow: 'hidden',
            boxShadow: '10px 16px 36px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.15)',
            border: '1px solid rgba(147,197,253,0.2)',
          }}
        >
          {/* Subtle Grid Pattern on Cover */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />

          {/* Accent Line */}
          <div
            style={{
              position: 'absolute',
              top: '1.2rem',
              left: '1.2rem',
              right: '1.2rem',
              height: '2px',
              backgroundColor: 'rgba(96,165,250,0.5)',
              borderRadius: '1px',
            }}
          />

          {/* Center Brand Badge */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -55%)',
              textAlign: 'center',
              width: '100%',
              padding: '0 1rem',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(96,165,250,0.16)',
                border: '1px solid rgba(147,197,253,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.75rem',
              }}
            >
              <BookOpen size={22} color="#93C5FD" strokeWidth={2} />
            </div>
            <div
              style={{
                color: '#FFFFFF',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: '1rem',
                letterSpacing: '-0.01em',
              }}
            >
              NoteCraft
            </div>
            <div
              style={{
                color: '#93C5FD',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 500,
                fontSize: '0.625rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                marginTop: '0.25rem',
              }}
            >
              Custom Edition
            </div>
          </div>

          {/* Spine Overlay */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '16px',
              background: 'linear-gradient(to right, rgba(0,0,0,0.4), transparent)',
            }}
          />
        </div>

        {/* Floating Pen Graphic */}
        <div
          style={{
            position: 'absolute',
            bottom: '-12px',
            right: '-18px',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            padding: '0.5rem 0.85rem',
            borderRadius: '999px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.725rem',
            fontWeight: 600,
            fontFamily: 'Inter, sans-serif',
            boxShadow: '0 4px 14px rgba(37,99,235,0.4)',
            zIndex: 20,
            border: '1px solid rgba(255,255,255,0.2)',
          }}
        >
          <PenTool size={13} />
          <span>Made for you</span>
        </div>
      </div>
    </div>
  )
}

// ─── Final CTA Component ────────────────────────────────────────────────────
export default function FinalCTA() {
  return (
    <section
      style={{
        backgroundColor: '#111827',
        padding: '5.5rem 1.25rem 6rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background Accent Gradients */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          left: '10%',
          width: '350px',
          height: '350px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-20%',
          right: '10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(96,165,250,0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        <div
          className="cta-grid"
          style={{
            backgroundColor: '#1F2937',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            padding: '3.5rem 2.5rem',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '3rem',
            alignItems: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {/* Left Column: Text & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
            }}
          >
            {/* Small Label */}
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  backgroundColor: 'rgba(37,99,235,0.2)',
                  color: '#60A5FA',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  padding: '0.38rem 0.9rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(96,165,250,0.3)',
                }}
              >
                <Sparkles size={12} />
                MAKE IT YOURS
              </span>
            </div>

            {/* Main Heading */}
            <h2
              style={{
                fontFamily: 'Inter, sans-serif',
                fontWeight: 800,
                fontSize: 'clamp(1.9rem, 3.5vw, 2.6rem)',
                color: '#FFFFFF',
                lineHeight: 1.18,
                letterSpacing: '-0.025em',
                margin: 0,
              }}
            >
              Ready to Create Your Perfect Notebook?
            </h2>

            {/* Supporting Description */}
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '1.025rem',
                color: '#D1D5DB',
                lineHeight: 1.65,
                margin: 0,
                maxWidth: '480px',
              }}
            >
              Choose your style, customize your cover, and create a notebook made just for you.
            </p>

            {/* CTA Buttons */}
            <div
              style={{
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap',
                alignItems: 'center',
                paddingTop: '0.75rem',
              }}
            >
              {/* Primary Button */}
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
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
                    fontSize: '0.935rem',
                    padding: '0.85rem 1.65rem',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    boxShadow: '0 4px 16px rgba(37,99,235,0.35)',
                    transition: 'background-color 0.18s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
                >
                  Start Customizing
                  <ArrowRight size={16} strokeWidth={2.2} />
                </Link>
              </motion.div>

              {/* Secondary Button */}
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/shop"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    backgroundColor: 'transparent',
                    color: '#F3F4F6',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.935rem',
                    padding: '0.85rem 1.65rem',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    border: '1.5px solid rgba(255,255,255,0.2)',
                    transition: 'border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#60A5FA'
                    e.currentTarget.style.color = '#60A5FA'
                    e.currentTarget.style.backgroundColor = 'rgba(96,165,250,0.08)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'
                    e.currentTarget.style.color = '#F3F4F6'
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  Explore Notebooks
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Column: Decorative Visual */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <CTANotebookMockup />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 900px) {
          .cta-grid {
            grid-template-columns: 1fr !important;
            padding: 2.5rem 1.5rem !important;
            gap: 2.5rem !important;
          }
        }
      `}</style>
    </section>
  )
}
