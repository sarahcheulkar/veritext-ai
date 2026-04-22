import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import Navbar from './components/Navbar'
import ThemeToggle from './components/ThemeToggle'
import ParticleBackground from './components/ParticleBackground'
import { useAuth } from './context/AuthContext'
import GlassCard from './components/GlassCard'
import PomodoroTracker from './components/PomodoroTracker'

import HomePage from './pages/HomePage'
import TextAnalyzerPage from './pages/TextAnalyzerPage'
import DocumentQAPage from './pages/DocumentQAPage'
import FlashcardPage from './pages/FlashcardPage'
import QuizPage from './pages/QuizPage'
import StudyPlannerPage from './pages/StudyPlannerPage'
import EthicsPage from './pages/EthicsPage'
import DevilsAdvocatePage from './pages/DevilsAdvocatePage'
import TranscriptionPage from './pages/TranscriptionPage'

/**
 * App – Root component
 * Sets up routing, navigation, particle background, and theme toggle.
 */
export default function App() {
  const { user, login, isInitializing } = useAuth()
  const [usernameInput, setUsernameInput] = React.useState('')

  if (isInitializing) return null;

  if (!user) {
    return (
      <div className="relative min-h-screen overflow-x-hidden flex items-center justify-center">
        <ParticleBackground />
        <div className="relative z-10 p-4">
          <GlassCard className="p-8 max-w-md w-full text-center" hover={false}>
            <h1 className="font-display font-extrabold text-4xl mb-4">
              Veri<span className="text-gradient">Text</span>
            </h1>
            <p className="opacity-60 text-sm mb-6">Enter your username to access your study planner and resume exactly where you left off.</p>
            <form onSubmit={(e) => { e.preventDefault(); login(usernameInput) }}>
              <input 
                type="text" 
                value={usernameInput}
                onChange={e => setUsernameInput(e.target.value)}
                placeholder="Username" 
                className="input-glass mb-4 text-center"
                required 
              />
              <button type="submit" className="btn-glow w-full">Sign In / Register</button>
            </form>
          </GlassCard>
        </div>
        <ThemeToggle />
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Animated particle background */}
      <ParticleBackground />

      {/* Navigation bar */}
      <Navbar />

      {/* Page routes with exit/enter animations */}
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/refiner" element={<TextAnalyzerPage />} />
          <Route path="/analyzer" element={<TextAnalyzerPage />} /> {/* Fallback */}
          <Route path="/document-qa" element={<DocumentQAPage />} />
          <Route path="/flashcards" element={<FlashcardPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/planner" element={<StudyPlannerPage />} />
          <Route path="/ethics" element={<EthicsPage />} />
          <Route path="/devils-advocate" element={<DevilsAdvocatePage />} />
          <Route path="/transcription" element={<TranscriptionPage />} />
        </Routes>
      </AnimatePresence>

      {/* Global Pomodoro Widget */}
      <PomodoroTracker />

      {/* Fixed theme toggle – bottom left */}
      <ThemeToggle />
    </div>
  )
}
