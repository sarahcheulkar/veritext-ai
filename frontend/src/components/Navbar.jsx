import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HiMenu, HiX, HiOutlineLogout } from 'react-icons/hi'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

/**
 * Navbar – Glassmorphism navigation bar
 * Fixed at top with blur effect, responsive mobile menu.
 */
const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/refiner', label: 'Style Refiner' },
  { path: '/document-qa', label: 'AI Evidence QA' },
  { path: '/flashcards', label: 'Flashcards' },
  { path: '/quiz', label: 'Quiz' },
  { path: '/planner', label: 'Study Planner' },
  { path: '/devils-advocate', label: 'Devil\'s Advocate' },
  { path: '/transcription', label: 'Transcription' },
  { path: '/ethics', label: 'Ethics Lab' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const { theme } = useTheme()
  const { user, logout } = useAuth()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div
        className={`mx-4 mt-4 rounded-2xl px-6 py-3 flex items-center justify-between
          ${theme === 'dark'
            ? 'bg-rhino-900/60 border border-white/10 backdrop-blur-2xl'
            : 'bg-white/60 border border-rhino-600/10 backdrop-blur-2xl'
          }
          shadow-lg transition-all duration-300`}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center
            shadow-md group-hover:shadow-accent/40 transition-shadow duration-300">
            <span className="text-white font-bold text-sm">V</span>
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            Veri<span className="text-gradient">Text</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                ${location.pathname === link.path
                  ? 'bg-accent/15 text-accent'
                  : theme === 'dark'
                    ? 'text-whiterock-200/70 hover:text-whiterock-100 hover:bg-white/5'
                    : 'text-rhino-600/70 hover:text-rhino-700 hover:bg-rhino-600/5'
                }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <div className="flex items-center gap-2 ml-4 pl-4 border-l border-white/10">
              <span className="text-sm opacity-60">@{user}</span>
              <button onClick={logout} className="p-1.5 rounded-md hover:bg-red-500/10 text-red-400 hover:text-red-500 transition-colors" title="Logout">
                <HiOutlineLogout size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Toggle mobile menu"
        >
          {mobileOpen ? <HiX size={22} /> : <HiMenu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`mx-4 mt-2 rounded-2xl p-4 md:hidden
              ${theme === 'dark'
                ? 'bg-rhino-900/80 border border-white/10 backdrop-blur-2xl'
                : 'bg-white/80 border border-rhino-600/10 backdrop-blur-2xl'
              } shadow-xl`}
          >
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${location.pathname === link.path
                    ? 'bg-accent/15 text-accent'
                    : theme === 'dark'
                      ? 'text-whiterock-200/70 hover:text-whiterock-100 hover:bg-white/5'
                      : 'text-rhino-600/70 hover:text-rhino-700 hover:bg-rhino-600/5'
                  }`}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between px-4">
                <span className="text-sm opacity-60">@{user}</span>
                <button onClick={logout} className="text-sm text-red-400 flex items-center gap-1">
                  Logout <HiOutlineLogout />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
