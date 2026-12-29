import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BookOpen,
  Search,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = [
  { label: 'Home',       to: '/' },
  { label: 'Shop',       to: '/shop' },
  { label: 'Categories', to: '/categories' },
]

const MOBILE_EXTRA = [
  { label: 'Wishlist', to: '/wishlist', icon: Heart },
  { label: 'Account',  to: '/account',  icon: User  },
]

const mobileMenuVariants = {
  hidden:  { opacity: 0, y: -8, scale: 0.98 },
  visible: { opacity: 1, y: 0,  scale: 1,   transition: { duration: 0.22, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.18, ease: 'easeIn'  } },
}

export default function Navbar({ cartCount = 0, wishlistCount = 0 }) {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled]  = useState(false)
  const location = useLocation()

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        boxShadow: scrolled ? '0 1px 8px rgba(0,0,0,0.07)' : 'none',
        transition: 'box-shadow 0.25s ease',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 1.25rem',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        {/* ── Logo ────────────────────────────────────── */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            textDecoration: 'none',
            flexShrink: 0,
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
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '1.15rem',
              color: '#111827',
              letterSpacing: '-0.02em',
            }}
          >
            NoteCraft
          </span>
        </Link>

        {/* ── Desktop Nav ─────────────────────────────── */}
        <nav
          className="desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
          }}
        >
          {NAV_LINKS.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                fontFamily: 'Inter, sans-serif',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.9rem',
                color: isActive ? '#2563EB' : '#374151',
                textDecoration: 'none',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                backgroundColor: isActive ? '#EFF6FF' : 'transparent',
                transition: 'color 0.18s, background-color 0.18s',
              })}
              onMouseEnter={e => {
                if (!e.currentTarget.classList.contains('active-link')) {
                  e.currentTarget.style.backgroundColor = '#F9FAFB'
                  e.currentTarget.style.color = '#111827'
                }
              }}
              onMouseLeave={e => {
                const isActive = e.currentTarget.getAttribute('aria-current') === 'page'
                e.currentTarget.style.backgroundColor = isActive ? '#EFF6FF' : 'transparent'
                e.currentTarget.style.color = isActive ? '#2563EB' : '#374151'
              }}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* ── Desktop Right Icons ─────────────────────── */}
        <div
          className="desktop-icons"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
          }}
        >
          {user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                textDecoration: 'none',
                marginRight: '0.35rem',
              }}
            >
              <ShieldCheck size={14} color="#38BDF8" /> Admin
            </Link>
          )}

          <IconBtn to="/search"  aria="Search"   icon={<Search  size={19} />} />
          <IconBtn to="/wishlist" aria="Wishlist" icon={<Heart   size={19} />} badge={wishlistCount} />
          <IconBtn to="/cart"    aria="Cart"      icon={<ShoppingCart size={19} />} badge={cartCount} />
          <IconBtn to="/account" aria="Account"   icon={<User    size={19} />} />
        </div>

        {/* ── Mobile Right ────────────────────────────── */}
        <div
          className="mobile-icons"
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '0.1rem',
          }}
        >
          <IconBtn to="/search" aria="Search" icon={<Search size={19} />} />
          <IconBtn to="/cart"   aria="Cart"   icon={<ShoppingCart size={19} />} badge={cartCount} />

          <button
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(prev => !prev)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.45rem',
              borderRadius: '8px',
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? 'close' : 'open'}
                initial={{ opacity: 0, rotate: -45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 45 }}
                transition={{ duration: 0.15 }}
                style={{ display: 'flex' }}
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ─────────────────────────────── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position: 'absolute',
              top: '64px',
              left: 0,
              right: 0,
              backgroundColor: '#FFFFFF',
              borderBottom: '1px solid #E5E7EB',
              boxShadow: '0 8px 24px rgba(0,0,0,0.09)',
              padding: '0.75rem 1.25rem 1.25rem',
              zIndex: 49,
            }}
          >
            {/* Primary nav links */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              {NAV_LINKS.map(({ label, to }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  style={({ isActive }) => ({
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.95rem',
                    color: isActive ? '#2563EB' : '#374151',
                    textDecoration: 'none',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    backgroundColor: isActive ? '#EFF6FF' : 'transparent',
                    display: 'block',
                    transition: 'background-color 0.15s',
                  })}
                >
                  {label}
                </NavLink>
              ))}

              {/* Divider */}
              <div style={{ height: '1px', backgroundColor: '#F3F4F6', margin: '0.5rem 0' }} />

              {/* Extra mobile links */}
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    color: '#0F172A',
                    textDecoration: 'none',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    backgroundColor: '#F1F5F9',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    transition: 'background-color 0.15s',
                  }}
                >
                  <ShieldCheck size={17} color="#2563EB" />
                  Admin Dashboard
                </NavLink>
              )}

              {MOBILE_EXTRA.map(({ label, to, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  style={({ isActive }) => ({
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.95rem',
                    color: isActive ? '#2563EB' : '#374151',
                    textDecoration: 'none',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    backgroundColor: isActive ? '#EFF6FF' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    transition: 'background-color 0.15s',
                  })}
                >
                  <Icon size={17} />
                  {label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Responsive styles ────────────────────────── */}
      <style>{`
        @media (max-width: 767px) {
          .desktop-nav   { display: none !important; }
          .desktop-icons { display: none !important; }
          .mobile-icons  { display: flex !important; }
        }
      `}</style>
    </header>
  )
}

/* ── Icon button helper ──────────────────────────────── */
function IconBtn({ to, aria, icon, badge }) {
  return (
    <Link
      to={to}
      aria-label={aria}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '38px',
        height: '38px',
        borderRadius: '8px',
        color: '#374151',
        textDecoration: 'none',
        transition: 'background-color 0.15s, color 0.15s',
        flexShrink: 0,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.backgroundColor = '#F3F4F6'
        e.currentTarget.style.color = '#111827'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = 'transparent'
        e.currentTarget.style.color = '#374151'
      }}
    >
      {icon}
      {badge !== undefined && (
        <span
          style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            minWidth: '16px',
            height: '16px',
            borderRadius: '50%',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            fontSize: '0.6rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 3px',
            fontFamily: 'Inter, sans-serif',
            lineHeight: 1,
          }}
        >
          {badge}
        </span>
      )}
    </Link>
  )
}
