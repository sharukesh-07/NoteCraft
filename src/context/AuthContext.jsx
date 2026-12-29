import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredUser())
  const [token, setToken] = useState(() => authService.getToken())
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const currentToken = authService.getToken()
    if (!currentToken) {
      setUser(null)
      setToken(null)
      setLoading(false)
      return
    }

    setToken(currentToken)
    const res = await authService.getCurrentUser()
    if (res.success && res.data) {
      setUser(res.data)
    } else {
      setUser(null)
      setToken(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (credentials) => {
    const res = await authService.login(credentials)
    if (res.success && res.data?.token) {
      setToken(res.data.token)
      setUser(res.data.user)
    }
    return res
  }

  const register = async (userData) => {
    const res = await authService.register(userData)
    if (res.success && res.data?.token) {
      setToken(res.data.token)
      setUser(res.data.user)
    }
    return res
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      login: async () => ({ success: false }),
      register: async () => ({ success: false }),
      logout: () => {},
      refreshUser: async () => {},
    }
  }
  return context
}
