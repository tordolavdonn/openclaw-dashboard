import React, { createContext, useContext, useState, useEffect } from 'react'
import { getSettings, saveSettings } from '../utils/storage'

const AuthContext = createContext()

// Simple hash function (not cryptographically secure, but sufficient for local storage)
const simpleHash = (str) => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return hash.toString()
}

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [hasPassword, setHasPassword] = useState(false)

  useEffect(() => {
    const settings = getSettings()
    const hasStoredPassword = settings.passwordHash !== null
    setHasPassword(hasStoredPassword)
    
    // Check if user was previously authenticated (session storage)
    const sessionAuth = sessionStorage.getItem('openclaw_auth')
    if (sessionAuth === 'true' && hasStoredPassword) {
      setIsAuthenticated(true)
    }
    
    setIsLoading(false)
  }, [])

  const setupPassword = (password) => {
    if (!password || password.length < 4) {
      throw new Error('Password must be at least 4 characters long')
    }

    const hash = simpleHash(password)
    const settings = getSettings()
    settings.passwordHash = hash
    
    if (saveSettings(settings)) {
      setHasPassword(true)
      setIsAuthenticated(true)
      sessionStorage.setItem('openclaw_auth', 'true')
      return true
    }
    
    throw new Error('Failed to save password')
  }

  const login = (password) => {
    const settings = getSettings()
    const hash = simpleHash(password)
    
    if (settings.passwordHash === hash) {
      setIsAuthenticated(true)
      sessionStorage.setItem('openclaw_auth', 'true')
      return true
    }
    
    throw new Error('Invalid password')
  }

  const logout = () => {
    setIsAuthenticated(false)
    sessionStorage.removeItem('openclaw_auth')
  }

  const changePassword = (currentPassword, newPassword) => {
    const settings = getSettings()
    const currentHash = simpleHash(currentPassword)
    
    if (settings.passwordHash !== currentHash) {
      throw new Error('Current password is incorrect')
    }

    if (!newPassword || newPassword.length < 4) {
      throw new Error('New password must be at least 4 characters long')
    }

    const newHash = simpleHash(newPassword)
    settings.passwordHash = newHash
    
    if (saveSettings(settings)) {
      return true
    }
    
    throw new Error('Failed to save new password')
  }

  const value = {
    isAuthenticated,
    isLoading,
    hasPassword,
    setupPassword,
    login,
    logout,
    changePassword
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}