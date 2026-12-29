import { Link } from 'react-router-dom'
import { BookOpen, Camera, X, MessageCircle, Play, Mail } from 'lucide-react'

const SHOP_LINKS = [
  { label: 'Ruled Notebook',     to: '/shop' },
  { label: 'Unruled Notebook',   to: '/shop' },
  { label: '2 Line Notebook',    to: '/shop' },
  { label: '4 Line Notebook',    to: '/shop' },
  { label: 'Graph Notebook',     to: '/shop' },
  { label: 'Dot Grid Notebook',  to: '/shop' },
]

const COMPANY_LINKS = [
  { label: 'About',   to: '/about'   },
  { label: 'Contact', to: '/contact' },
  { label: 'FAQ',     to: '/faq'     },
]

const SUPPORT_LINKS = [
  { label: 'Shipping',         to: '/shipping'         },
  { label: 'Returns',          to: '/returns'          },
  { label: 'Privacy Policy',   to: '/privacy'          },
  { label: "Terms & Conditions", to: '/terms'          },
]

const SOCIAL = [
  { label: 'Instagram', icon: Camera,         href: '#' },
  { label: 'Twitter/X', icon: X,              href: '#' },
  { label: 'Community', icon: MessageCircle,  href: '#' },
  { label: 'YouTube',   icon: Play,           href: '#' },
  { label: 'Email',     icon: Mail,           href: '#' },
]

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: '#111827',
        color: '#D1D5DB',
        fontFamily: 'Inter, sans-serif',
        marginTop: 'auto',
      }}
    >
      {/* ── Main grid ─────────────────────────────────── */}
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '3.5rem 1.25rem 2.5rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '2.5rem',
        }}
      >
        {/* Brand column */}
        <div style={{ gridColumn: 'span 1' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              textDecoration: 'none',
              marginBottom: '1rem',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BookOpen size={17} color="#FFFFFF" strokeWidth={2.2} />
            </div>
            <span
              style={{
                fontWeight: 700,
                fontSize: '1.1rem',
                color: '#F9FAFB',
                letterSpacing: '-0.02em',
              }}
            >
              NoteCraft
            </span>
          </Link>

          <p
            style={{
              fontSize: '0.875rem',
              color: '#9CA3AF',
              lineHeight: 1.7,
              marginBottom: '1.5rem',
              maxWidth: '200px',
            }}
          >
            Create. Customize. Write.
          </p>

          {/* Social icons */}
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {SOCIAL.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: '#1F2937',
                  color: '#9CA3AF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none',
                  transition: 'background-color 0.18s, color 0.18s',
                  border: '1px solid #374151',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.backgroundColor = '#2563EB'
                  e.currentTarget.style.color = '#FFFFFF'
                  e.currentTarget.style.borderColor = '#2563EB'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.backgroundColor = '#1F2937'
                  e.currentTarget.style.color = '#9CA3AF'
                  e.currentTarget.style.borderColor = '#374151'
                }}
              >
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        {/* Shop column */}
        <FooterCol title="Shop" links={SHOP_LINKS} />

        {/* Company column */}
        <FooterCol title="Company" links={COMPANY_LINKS} />

        {/* Support column */}
        <FooterCol title="Support" links={SUPPORT_LINKS} />
      </div>

      {/* ── Bottom bar ────────────────────────────────── */}
      <div
        style={{
          borderTop: '1px solid #1F2937',
          padding: '1.25rem 1.25rem',
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <p style={{ fontSize: '0.8rem', color: '#6B7280' }}>
            © 2026 NoteCraft. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            {['Privacy Policy', 'Terms & Conditions'].map(label => (
              <Link
                key={label}
                to="#"
                style={{
                  fontSize: '0.8rem',
                  color: '#6B7280',
                  textDecoration: 'none',
                  transition: 'color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = '#D1D5DB')}
                onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ── Column helper ──────────────────────────────────────── */
function FooterCol({ title, links }) {
  return (
    <div>
      <h3
        style={{
          fontWeight: 600,
          color: '#F9FAFB',
          marginBottom: '1rem',
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          fontSize: '0.75rem',
        }}
      >
        {title}
      </h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {links.map(({ label, to }) => (
          <li key={label}>
            <Link
              to={to}
              style={{
                fontSize: '0.875rem',
                color: '#9CA3AF',
                textDecoration: 'none',
                transition: 'color 0.15s',
                display: 'inline-block',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F9FAFB')}
              onMouseLeave={e => (e.currentTarget.style.color = '#9CA3AF')}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
