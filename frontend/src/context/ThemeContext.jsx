import React, { createContext, useContext, useState, useEffect } from 'react'

/**
 * ThemeContext
 * Manages dark/light mode toggle with localStorage persistence.
 * Applies the theme class to the document body for CSS targeting.
 */
const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Load saved preference or default to dark
    const saved = localStorage.getItem('veritext-theme')
    return saved || 'dark'
  })

  useEffect(() => {
    // Apply theme class to body and persist preference
    document.body.className = theme
    document.documentElement.classList.remove('dark', 'light')
    document.documentElement.classList.add(theme)
    localStorage.setItem('veritext-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
