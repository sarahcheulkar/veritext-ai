import React from 'react'
import { motion } from 'framer-motion'
import { HiSun, HiMoon } from 'react-icons/hi'
import { useTheme } from '../context/ThemeContext'

/**
 * ThemeToggle – Fixed bottom-left toggle button
 * Animated switch between dark and light modes.
 * Preference persists via ThemeContext + localStorage.
 */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <motion.button
      onClick={toggleTheme}
      className={`fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full flex items-center justify-center
        cursor-pointer transition-all duration-300 shadow-lg
        ${theme === 'dark'
          ? 'bg-rhino-700/80 border border-white/15 backdrop-blur-lg hover:bg-rhino-600/80'
          : 'bg-white/80 border border-rhino-600/15 backdrop-blur-lg hover:bg-white/90'
        }`}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        exit={{ rotate: 90, opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {theme === 'dark' ? (
          <HiSun className="text-yellow-400 text-xl" />
        ) : (
          <HiMoon className="text-rhino-600 text-xl" />
        )}
      </motion.div>
    </motion.button>
  )
}
