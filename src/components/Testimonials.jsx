import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Ananya R.',
    role: 'College Student',
    rating: 5,
    review:
      'The ruled notebook quality is excellent and I loved adding my custom cover title! It feels so premium and durable for everyday lectures.',
    initials: 'AR',
    bgColor: '#EFF6FF',
    textColor: '#2563EB',
  },
  {
    id: 2,
    name: 'Vikram S.',
    role: 'Graphic Designer',
    rating: 5,
    review:
      'The dot grid paper is perfect for bullet journaling and UI wireframing. The paper thickness has zero ink bleed-through!',
    initials: 'VS',
    bgColor: '#F0FDF4',
    textColor: '#16A34A',
  },
  {
    id: 3,
    name: 'Priya Sharma',
    role: 'Content Creator',
    rating: 5,
    review:
      'Ordering was super easy! Uploading my custom artwork for the cover worked seamlessly and delivery was surprisingly fast.',
    initials: 'PS',
    bgColor: '#FEF3C7',
    textColor: '#D97706',
  },
  {
    id: 4,
    name: 'Rahul Nair',
    role: 'Engineering Student',
    rating: 5,
    review:
      'The graph notebook is ideal for circuit diagrams, math calculations, and technical notes. Outstanding binding quality.',
    initials: 'RN',
    bgColor: '#F3E8FF',
    textColor: '#9333EA',
  },
  {
    id: 5,
    name: 'Sneha Patel',
    role: 'Architect',
    rating: 5,
    review:
      'I love the unruled blank canvas. The smooth paper texture handles fine liners, gel pens, and charcoal sketching wonderfully.',
    initials: 'SP',
    bgColor: '#FCE7F3',
    textColor: '#DB2777',
  },
  {
    id: 6,
    name: 'Aditya K.',
    role: 'Journal Enthusiast',
    rating: 5,
    review:
      'NoteCraft is my go-to for notebooks now. Personalizing a 240-page notebook with my own title was a total breeze!',
    initials: 'AK',
    bgColor: '#E0F2FE',
    textColor: '#0284C7',
  },
]

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(1) // 1 for next, -1 for prev
  const [cardsPerView, setCardsPerView] = useState(3)
  const [isHovered, setIsHovered] = useState(false)

  // Handle responsive cards per view
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setCardsPerView(1)
      } else if (window.innerWidth < 1024) {
        setCardsPerView(2)
      } else {
        setCardsPerView(3)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const totalSlides = Math.ceil(TESTIMONIALS.length / cardsPerView)

  // Keep currentIndex in bounds if totalSlides changes on resize
  useEffect(() => {
    if (currentIndex >= totalSlides && totalSlides > 0) {
      setCurrentIndex(totalSlides - 1)
    }
  }, [totalSlides, currentIndex])

  // Auto-slide every 5 seconds (pauses when hovered)
  useEffect(() => {
    if (isHovered || totalSlides <= 1) return
    const timer = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev + 1) % totalSlides)
    }, 5000)
    return () => clearInterval(timer)
  }, [isHovered, totalSlides])

  const handlePrev = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1))
  }

  const handleNext = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev === totalSlides - 1 ? 0 : prev + 1))
  }

  const handleDotClick = (index) => {
    setDirection(index > currentIndex ? 1 : -1)
    setCurrentIndex(index)
  }

  // Get items for current slide
  const visibleTestimonials = TESTIMONIALS.slice(
    currentIndex * cardsPerView,
    currentIndex * cardsPerView + cardsPerView
  )

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
    },
    exit: (dir) => ({
      x: dir > 0 ? -40 : 40,
      opacity: 0,
      transition: { duration: 0.3, ease: 'easeIn' },
    }),
  }

  return (
    <section
      style={{
        backgroundColor: '#FAFAFA',
        padding: '5.5rem 1.25rem 6rem',
        borderTop: '1px solid #E5E7EB',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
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
            WHAT OUR CUSTOMERS SAY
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
            Loved by Notebook Lovers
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
            See what our customers have to say about their NoteCraft experience.
          </p>
        </motion.div>

        {/* Carousel Area */}
        <div style={{ position: 'relative', overflow: 'hidden', padding: '0.5rem 0.25rem 1rem' }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="testimonials-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${cardsPerView}, 1fr)`,
                gap: '1.5rem',
              }}
            >
              {visibleTestimonials.map((item) => (
                <div
                  key={item.id}
                  className="testimonial-card"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    padding: '2rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.25rem',
                    transition: 'box-shadow 0.3s ease, border-color 0.3s ease, transform 0.3s ease',
                  }}
                >
                  {/* Top: Stars & Review */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {/* Star Rating */}
                    <div style={{ display: 'flex', gap: '0.2rem' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          fill={i < item.rating ? '#F59E0B' : '#E5E7EB'}
                          color={i < item.rating ? '#F59E0B' : '#CBD5E1'}
                          strokeWidth={1}
                        />
                      ))}
                    </div>

                    {/* Review Text */}
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.935rem',
                        color: '#374151',
                        lineHeight: 1.6,
                        margin: 0,
                        fontStyle: 'italic',
                      }}
                    >
                      &ldquo;{item.review}&rdquo;
                    </p>
                  </div>

                  {/* Bottom: Avatar & Name */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      paddingTop: '1rem',
                      borderTop: '1px solid #F3F4F6',
                    }}
                  >
                    {/* Initials Avatar */}
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: item.bgColor,
                        color: item.textColor,
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        border: '1px solid rgba(0,0,0,0.05)',
                      }}
                    >
                      {item.initials}
                    </div>

                    {/* Name & Role */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: '#111827',
                        }}
                      >
                        {item.name}
                      </span>
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 400,
                          fontSize: '0.8rem',
                          color: '#6B7280',
                        }}
                      >
                        {item.role}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel Navigation & Pagination Dots */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.5rem',
            marginTop: '2.5rem',
          }}
        >
          {/* Previous Button */}
          <button
            aria-label="Previous testimonial"
            onClick={handlePrev}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #E5E7EB',
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#2563EB'
              e.currentTarget.style.color = '#2563EB'
              e.currentTarget.style.transform = 'scale(1.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E5E7EB'
              e.currentTarget.style.color = '#374151'
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            <ChevronLeft size={20} strokeWidth={2} />
          </button>

          {/* Pagination Dots */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {[...Array(totalSlides)].map((_, idx) => (
              <button
                key={idx}
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => handleDotClick(idx)}
                style={{
                  width: idx === currentIndex ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '999px',
                  backgroundColor: idx === currentIndex ? '#2563EB' : '#D1D5DB',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>

          {/* Next Button */}
          <button
            aria-label="Next testimonial"
            onClick={handleNext}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #E5E7EB',
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#2563EB'
              e.currentTarget.style.color = '#2563EB'
              e.currentTarget.style.transform = 'scale(1.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E5E7EB'
              e.currentTarget.style.color = '#374151'
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            <ChevronRight size={20} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Hover & Responsive CSS */}
      <style>{`
        .testimonial-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 30px rgba(37,99,235,0.08), 0 4px 10px rgba(0,0,0,0.03) !important;
          border-color: #BFDBFE !important;
        }

        @media (max-width: 1024px) {
          .testimonials-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        @media (max-width: 640px) {
          .testimonials-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  )
}
