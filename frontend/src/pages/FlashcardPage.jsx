import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import { HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineRefresh } from 'react-icons/hi'

/**
 * FlashcardPage – Module 3
 * Input text → generate flashcards → interactive flip-card study mode.
 */

const API = '/api'

export default function FlashcardPage() {
  const { theme } = useTheme()
  const [text, setText] = useState('')
  const [numCards, setNumCards] = useState(10)
  const [flashcards, setFlashcards] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [studyMode, setStudyMode] = useState(false)

  const handleGenerate = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await axios.post(`${API}/generate_flashcards`, {
        text,
        num_cards: numCards,
      })
      setFlashcards(res.data.flashcards || [])
      setCurrentIndex(0)
      setFlipped(false)
      if (res.data.flashcards?.length > 0) {
        setStudyMode(true)
      }
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const nextCard = () => {
    setFlipped(false)
    setTimeout(() => {
      setCurrentIndex(prev => Math.min(prev + 1, flashcards.length - 1))
    }, 150)
  }

  const prevCard = () => {
    setFlipped(false)
    setTimeout(() => {
      setCurrentIndex(prev => Math.max(prev - 1, 0))
    }, 150)
  }

  const resetStudy = async () => {
    try {
      await axios.post(`${API}/record_flashcards`, {
        cards_studied: Math.min(currentIndex + 1, flashcards.length),
        cards_known: Math.min(currentIndex + 1, flashcards.length), // Approx known
        topic: 'General',
        duration_minutes: 0
      })
    } catch (err) {
      console.error('Failed to record flashcards:', err)
    }
    setStudyMode(false)
    setFlashcards([])
    setCurrentIndex(0)
    setFlipped(false)
  }

  const card = flashcards[currentIndex]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="font-display font-bold text-4xl mb-2">
          Flashcard <span className="text-gradient">Generator</span>
        </h1>
        <p className={`text-base ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Generate and study flashcards from any text
        </p>
      </motion.div>

      <div className="max-w-3xl mx-auto">
        {/* Input Mode */}
        {!studyMode && (
          <>
            <GlassCard className="p-6 mb-6" hover={false} delay={0.1}>
              <textarea
                className="textarea-glass"
                placeholder="Paste your study material here..."
                value={text}
                onChange={e => setText(e.target.value)}
                rows={8}
              />
              <div className="flex flex-wrap items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <label className="text-sm opacity-60">Cards:</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={numCards}
                    onChange={e => setNumCards(parseInt(e.target.value) || 5)}
                    className="input-glass w-20 text-center"
                  />
                </div>
                <button
                  onClick={handleGenerate}
                  disabled={loading || !text.trim()}
                  className="btn-glow disabled:opacity-50"
                >
                  {loading ? 'Generating...' : '⚡ Generate Flashcards'}
                </button>
              </div>
            </GlassCard>
          </>
        )}

        {/* Study Mode */}
        {studyMode && card && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Progress bar */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={resetStudy} className="btn-outline text-sm py-2 px-4">
                <HiOutlineRefresh className="inline mr-1" /> New Set
              </button>
              <div className="text-sm opacity-60">
                Card {currentIndex + 1} of {flashcards.length}
              </div>
            </div>

            {/* Progress indicator */}
            <div className={`w-full h-1.5 rounded-full mb-6 ${theme === 'dark' ? 'bg-white/10' : 'bg-rhino-600/10'}`}>
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-accent to-purple-500"
                animate={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Flip Card */}
            <div
              className="flip-card w-full h-72 md:h-80 cursor-pointer mb-6"
              onClick={() => setFlipped(!flipped)}
            >
              <div className={`flip-card-inner w-full h-full ${flipped ? 'flipped' : ''}`}>
                {/* Front */}
                <div className="flip-card-front absolute inset-0">
                  <GlassCard className="w-full h-full flex flex-col items-center justify-center p-8"
                    hover={false}>
                    <div className={`text-xs uppercase tracking-wider mb-4
                      ${theme === 'dark' ? 'text-accent/60' : 'text-accent'}`}
                    >
                      {card.type === 'definition' ? '📖 Definition' : card.type === 'fill_blank' ? '✏️ Fill Blank' : '💡 Concept'}
                    </div>
                    <p className="text-lg md:text-xl font-medium text-center leading-relaxed">
                      {card.front}
                    </p>
                    <div className="mt-6 text-xs opacity-40">Click to reveal answer</div>
                  </GlassCard>
                </div>

                {/* Back */}
                <div className="flip-card-back absolute inset-0">
                  <GlassCard
                    className="w-full h-full flex flex-col items-center justify-center p-8 border-accent/30"
                    hover={false}
                  >
                    <div className="text-xs uppercase tracking-wider mb-4 text-emerald-600 dark:text-emerald-400">
                      ✅ Answer
                    </div>
                    <p className="text-lg md:text-xl font-medium text-center leading-relaxed">
                      {card.back}
                    </p>
                    <div className="mt-6 text-xs opacity-40">Click to see question</div>
                  </GlassCard>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={prevCard}
                disabled={currentIndex === 0}
                className={`p-3 rounded-xl transition-all duration-200 disabled:opacity-30
                  ${theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-rhino-600/5 hover:bg-rhino-600/10'}`}
              >
                <HiOutlineChevronLeft className="text-xl" />
              </button>

              {/* Card dots */}
              <div className="flex gap-1.5">
                {flashcards.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setFlipped(false); setCurrentIndex(i) }}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-200
                      ${i === currentIndex
                        ? 'bg-accent w-6'
                        : theme === 'dark' ? 'bg-white/20 hover:bg-white/40' : 'bg-rhino-600/20 hover:bg-rhino-600/40'
                      }`}
                  />
                ))}
              </div>

              <button
                onClick={nextCard}
                disabled={currentIndex === flashcards.length - 1}
                className={`p-3 rounded-xl transition-all duration-200 disabled:opacity-30
                  ${theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-rhino-600/5 hover:bg-rhino-600/10'}`}
              >
                <HiOutlineChevronRight className="text-xl" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
