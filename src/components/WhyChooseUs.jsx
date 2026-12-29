import { motion } from 'framer-motion'
import { Sparkles, BookOpen, PenLine, Truck, Check } from 'lucide-react'

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Personalized Covers',
    description: 'Upload your own image or choose a cover design that matches your style.',
  },
  {
    icon: BookOpen,
    title: 'Quality Paper',
    description: 'Premium paper designed for smooth and comfortable everyday writing.',
  },
  {
    icon: PenLine,
    title: 'Made Your Way',
    description: 'Choose the notebook type and page count that works best for you.',
  },
  {
    icon: Truck,
    title: 'Made & Delivered',
    description: 'Your customized notebook is carefully prepared and delivered to your doorstep.',
  },
]

const TRUST_HIGHLIGHTS = [
  'Custom Covers',
  'Premium Paper',
  'Multiple Page Options',
  'Secure Checkout',
]

export default function WhyChooseUs() {
  return (
    <section
      style={{
        backgroundColor: '#FAFAFA',
        padding: '5.5rem 1.25rem 6rem',
        borderTop: '1px solid #E5E7EB',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            textAlign: 'center',
            marginBottom: '3.5rem',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              fontSize: '0.7rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '0.38rem 0.9rem',
              borderRadius: '999px',
              border: '1px solid #BFDBFE',
              marginBottom: '0.85rem',
            }}
          >
            WHY NOTECRAFT
          </span>

          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)',
              color: '#111827',
              letterSpacing: '-0.025em',
              margin: '0 0 0.75rem 0',
            }}
          >
            Made for Your Ideas
          </h2>

          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '1rem',
              color: '#6B7280',
              maxWidth: '520px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            More than a notebook. A personalized writing experience made just for you.
          </p>
        </motion.div>

        {/* Feature Cards Grid */}
        <motion.div
          className="why-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                whileHover={{ y: -5 }}
                className="why-card"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  padding: '2rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  transition: 'box-shadow 0.3s ease, border-color 0.3s ease',
                }}
              >
                {/* Icon Box */}
                <div
                  className="why-icon-box"
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #BFDBFE',
                    transition: 'transform 0.25s ease, background-color 0.25s ease, color 0.25s ease',
                  }}
                >
                  <Icon size={22} strokeWidth={2} />
                </div>

                {/* Title & Description */}
                <div>
                  <h3
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      color: '#111827',
                      margin: '0 0 0.4rem 0',
                    }}
                  >
                    {feature.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.875rem',
                      color: '#6B7280',
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Horizontal Trust Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{
            marginTop: '3.5rem',
            paddingTop: '2rem',
            borderTop: '1px dashed #E5E7EB',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem 2.5rem',
          }}
        >
          {TRUST_HIGHLIGHTS.map((item) => (
            <span
              key={item}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 600,
                fontSize: '0.85rem',
                color: '#374151',
              }}
            >
              <div
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#DCFCE7',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Check size={12} strokeWidth={3} />
              </div>
              {item}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Grid & Responsive Styles */}
      <style>{`
        .why-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .why-card:hover {
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        .why-card:hover .why-icon-box {
          transform: scale(1.08);
          background-color: #2563EB !important;
          color: #FFFFFF !important;
        }

        @media (max-width: 1024px) {
          .why-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.25rem;
          }
        }

        @media (max-width: 640px) {
          .why-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
        }
      `}</style>
    </section>
  )
}
