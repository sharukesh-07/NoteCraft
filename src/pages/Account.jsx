import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, User, ShoppingBag, Settings, Heart, LogOut, Lock, Mail, Phone, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'

export default function Account() {
  const { user, isAuthenticated, login, register, logout, loading: authLoading } = useAuth()
  const { orders } = useApp()
  const navigate = useNavigate()

  // Form mode: 'login' | 'register'
  const [mode, setMode] = useState('login')

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register form state
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPassword, setRegPassword] = useState('')

  // Status feedback
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!loginEmail || !loginPassword) {
      setErrorMsg('Please fill in both email and password.')
      return
    }

    setIsSubmitting(true)
    const res = await login({ email: loginEmail, password: loginPassword })
    setIsSubmitting(false)

    if (res.success) {
      setSuccessMsg('Logged in successfully!')
    } else {
      setErrorMsg(res.message || 'Login failed. Please check your credentials.')
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!regName || !regEmail || !regPassword) {
      setErrorMsg('Please fill in all required fields.')
      return
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.')
      return
    }

    setIsSubmitting(true)
    const res = await register({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
    })
    setIsSubmitting(false)

    if (res.success) {
      setSuccessMsg('Account created successfully!')
    } else {
      setErrorMsg(res.message || 'Registration failed. Please try again.')
    }
  }

  // Common Layout Styles
  const cardStyle = {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E5E7EB',
    padding: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
  }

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
  const handleFocus = (e) => (e.target.style.borderColor = '#2563EB')
  const handleBlur = (e) => (e.target.style.borderColor = '#D1D5DB')

  return (
    <main
      style={{
        backgroundColor: '#FAFAFA',
        minHeight: 'calc(100vh - 64px)',
        padding: '2.5rem 1.25rem 5rem',
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Page Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 800,
              fontSize: '2rem',
              color: '#111827',
              margin: '0 0 0.25rem 0',
              letterSpacing: '-0.03em',
            }}
          >
            My Account
          </h1>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '1rem', color: '#6B7280', margin: 0 }}>
            {isAuthenticated
              ? 'Welcome back to NoteCraft. Manage your orders and preferences here.'
              : 'Log in or create a NoteCraft account to track your orders and save customized notebooks.'}
          </p>
        </div>

        {!isAuthenticated ? (
          /* ── UNAUTHENTICATED: LOGIN / REGISTER CARD ── */
          <div style={{ maxWidth: '480px', margin: '0 auto' }}>
            <div style={cardStyle}>
              {/* Tab Selector */}
              <div
                style={{
                  display: 'flex',
                  backgroundColor: '#F3F4F6',
                  borderRadius: '10px',
                  padding: '4px',
                  marginBottom: '1.5rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setErrorMsg('')
                    setSuccessMsg('')
                  }}
                  style={{
                    flex: 1,
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: mode === 'login' ? '#FFFFFF' : 'transparent',
                    color: mode === 'login' ? '#2563EB' : '#6B7280',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    boxShadow: mode === 'login' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register')
                    setErrorMsg('')
                    setSuccessMsg('')
                  }}
                  style={{
                    flex: 1,
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: mode === 'register' ? '#FFFFFF' : 'transparent',
                    color: mode === 'register' ? '#2563EB' : '#6B7280',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    boxShadow: mode === 'register' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  Register
                </button>
              </div>

              {/* Feedback Alerts */}
              {errorMsg && (
                <div
                  style={{
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#991B1B',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontFamily: 'Inter, sans-serif',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <AlertCircle size={16} /> {errorMsg}
                </div>
              )}

              {successMsg && (
                <div
                  style={{
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    color: '#065F46',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontFamily: 'Inter, sans-serif',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <CheckCircle2 size={16} /> {successMsg}
                </div>
              )}

              {mode === 'login' ? (
                /* LOGIN FORM */
                <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                      Password *
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      marginTop: '0.5rem',
                      width: '100%',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      padding: '0.85rem',
                      borderRadius: '10px',
                      border: 'none',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                    }}
                  >
                    {isSubmitting ? 'Logging in...' : 'Sign In'}
                  </button>
                </form>
              ) : (
                /* REGISTER FORM */
                <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="Sharukesh"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="sharukesh@example.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                      Password *
                    </label>
                    <input
                      type="password"
                      placeholder="At least 6 characters"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                      required
                      minLength={6}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      marginTop: '0.5rem',
                      width: '100%',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      padding: '0.85rem',
                      borderRadius: '10px',
                      border: 'none',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                    }}
                  >
                    {isSubmitting ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* ── AUTHENTICATED: DASHBOARD GRID ── */
          <div className="account-grid">
            {/* LEFT SIDEBAR: Nav & Profile Summary */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Profile Overview Card */}
              <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1.2rem',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  {user?.name ? user.name.charAt(0).toUpperCase() : <User size={24} />}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h3 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#111827', margin: '0 0 0.15rem 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.name || 'Customer'}
                  </h3>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: '#6B7280', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.email}
                  </span>
                  {user?.phone && (
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: '#9CA3AF', display: 'block', marginTop: '0.1rem' }}>
                      📞 {user.phone}
                    </span>
                  )}
                </div>
              </div>

              {/* Sidebar Navigation */}
              <div style={{ ...cardStyle, padding: '1rem' }}>
                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        backgroundColor: '#0F172A',
                        color: '#FFFFFF',
                        textDecoration: 'none',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <Settings size={18} color="#38BDF8" /> Admin Dashboard
                    </Link>
                  )}

                  <Link
                    to="/my-orders"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: '#EFF6FF',
                      color: '#2563EB',
                      textDecoration: 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                    }}
                  >
                    <Package size={18} /> My Orders
                  </Link>
                  <Link
                    to="/wishlist"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: 'transparent',
                      color: '#4B5563',
                      textDecoration: 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: '0.9rem',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <Heart size={18} /> Wishlist
                  </Link>
                  <Link
                    to="/cart"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: 'transparent',
                      color: '#4B5563',
                      textDecoration: 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: '0.9rem',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F4F6')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <ShoppingBag size={18} /> Cart
                  </Link>

                  <div style={{ height: '1px', backgroundColor: '#E5E7EB', margin: '0.5rem 0' }} />

                  {/* Logout Button */}
                  <button
                    type="button"
                    onClick={logout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      border: 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </nav>
              </div>
            </div>

            {/* MAIN CONTENT: Quick Overview & Orders Access */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Package size={20} color="#2563EB" /> Account Overview
                  </h2>
                  <Link
                    to="/my-orders"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#2563EB',
                      textDecoration: 'none',
                    }}
                  >
                    View All Orders →
                  </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                  <div style={{ backgroundColor: '#EFF6FF', borderRadius: '12px', padding: '1.25rem', border: '1px solid #DBEAFE' }}>
                    <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>
                      Profile Status
                    </span>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.1rem', fontWeight: 800, color: '#1E3A8A', marginTop: '0.25rem', display: 'block' }}>
                      Active Customer
                    </span>
                  </div>

                  <div style={{ backgroundColor: '#F0FDF4', borderRadius: '12px', padding: '1.25rem', border: '1px solid #DCFCE7' }}>
                    <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                      Quick Actions
                    </span>
                    <Link
                      to="/my-orders"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        color: '#15803D',
                        marginTop: '0.25rem',
                        display: 'inline-block',
                        textDecoration: 'underline',
                      }}
                    >
                      Track My Orders
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .account-grid {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 2rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .account-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }
      `}</style>
    </main>
  )
}
