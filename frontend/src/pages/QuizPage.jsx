import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'

/**
 * QuizPage – Module 4
 * Generate quizzes from text → take quiz with timer → see results.
 */

const API = '/api'

export default function QuizPage() {
  const { theme } = useTheme()
  const [text, setText] = useState('')
  const [numQuestions, setNumQuestions] = useState(5)
  const [difficulty, setDifficulty] = useState('medium')
  const [quiz, setQuiz] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [useTimer, setUseTimer] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const timerRef = useRef(null)

  // Timer logic
  useEffect(() => {
    if (useTimer && quiz && !showResults && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            setShowResults(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timerRef.current)
    }
  }, [useTimer, quiz, showResults, timeLeft])

  const handleGenerate = async () => {
    if (!text.trim()) return
    setLoading(true)
    setQuiz(null)
    setAnswers({})
    setCurrentQ(0)
    setShowResults(false)
    try {
      const res = await axios.post(`${API}/generate_quiz`, {
        text,
        num_questions: numQuestions,
        difficulty,
      })
      setQuiz(res.data)
      if (useTimer) {
        setTimeLeft(res.data.questions.length * 30) // 30s per question
      }
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const selectAnswer = (qId, answerIndex) => {
    setAnswers(prev => ({ ...prev, [qId]: answerIndex }))
  }

  const submitQuiz = async () => {
    clearInterval(timerRef.current)
    setShowResults(true)
    const scoreData = getScore()
    try {
      await axios.post(`${API}/record_quiz`, {
        score: scoreData.pct,
        total_questions: scoreData.total,
        correct_answers: scoreData.correct,
        difficulty: difficulty,
        topic: 'General'
      })
    } catch (err) {
      console.error('Failed to record quiz results:', err)
    }
  }

  const getScore = () => {
    if (!quiz) return { correct: 0, total: 0, pct: 0 }
    let correct = 0
    quiz.questions.forEach(q => {
      if (q.type === 'mcq' && answers[q.id] === q.correct_answer) {
        correct++
      }
    })
    const total = quiz.questions.filter(q => q.type === 'mcq').length
    return { correct, total, pct: total > 0 ? Math.round((correct / total) * 100) : 0 }
  }

  const resetQuiz = () => {
    setQuiz(null)
    setAnswers({})
    setCurrentQ(0)
    setShowResults(false)
    clearInterval(timerRef.current)
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  const question = quiz?.questions?.[currentQ]
  const score = getScore()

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
          Quiz <span className="text-gradient">Generator</span>
        </h1>
        <p className={`text-base ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Create quizzes from your study material and test your knowledge
        </p>
      </motion.div>

      <div className="max-w-3xl mx-auto">
        {/* Input Mode */}
        {!quiz && (
          <GlassCard className="p-6" hover={false} delay={0.1}>
            <textarea
              className="textarea-glass"
              placeholder="Paste your study material to generate a quiz..."
              value={text}
              onChange={e => setText(e.target.value)}
              rows={8}
            />

            <div className="flex flex-wrap items-center gap-4 mt-4">
              {/* Number of questions */}
              <div className="flex items-center gap-2">
                <label className="text-sm opacity-60">Questions:</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={numQuestions}
                  onChange={e => setNumQuestions(parseInt(e.target.value) || 5)}
                  className="input-glass w-20 text-center"
                />
              </div>

              {/* Difficulty */}
              <div className="flex items-center gap-2">
                <label className="text-sm opacity-60">Difficulty:</label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                  className="input-glass w-32 cursor-pointer"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              {/* Timer toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useTimer}
                  onChange={e => setUseTimer(e.target.checked)}
                  className="w-4 h-4 rounded accent-accent"
                />
                <span className="text-sm opacity-60">Timer</span>
              </label>

              <button
                onClick={handleGenerate}
                disabled={loading || !text.trim()}
                className="btn-glow disabled:opacity-50 ml-auto"
              >
                {loading ? 'Generating...' : '🎯 Generate Quiz'}
              </button>
            </div>
          </GlassCard>
        )}

        {/* Quiz Mode */}
        {quiz && !showResults && question && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              {/* Quiz header */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm opacity-60">
                  Question {currentQ + 1} / {quiz.questions.length}
                </span>
                <div className="flex items-center gap-3">
                  {useTimer && (
                    <span className={`text-sm font-mono font-bold ${timeLeft < 30 ? 'text-red-400' : 'text-accent'}`}>
                      ⏱ {formatTime(timeLeft)}
                    </span>
                  )}
                  <span className={`text-xs px-2 py-1 rounded-full
                    ${difficulty === 'easy' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      : difficulty === 'hard' ? 'bg-red-500/20 text-red-600 dark:text-red-400'
                      : 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'}`}
                  >
                    {difficulty}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className={`w-full h-1.5 rounded-full mb-6 ${theme === 'dark' ? 'bg-white/10' : 'bg-rhino-600/10'}`}>
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-purple-500"
                  animate={{ width: `${((currentQ + 1) / quiz.questions.length) * 100}%` }}
                />
              </div>

              {/* Question Card */}
              <GlassCard className="p-6 mb-6" hover={false}>
                <p className="text-lg font-medium mb-6">{question.question}</p>

                {question.type === 'mcq' ? (
                  <div className="space-y-3">
                    {question.options.map((option, i) => (
                      <button
                        key={i}
                        onClick={() => selectAnswer(question.id, i)}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-200
                          ${answers[question.id] === i
                            ? 'border-accent bg-accent/10 shadow-md'
                            : theme === 'dark'
                              ? 'border-white/10 hover:border-white/20 hover:bg-white/5'
                              : 'border-rhino-600/10 hover:border-rhino-600/20 hover:bg-rhino-600/5'
                          }`}
                      >
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg mr-3 text-sm font-bold
                          ${answers[question.id] === i
                            ? 'bg-accent text-white'
                            : theme === 'dark' ? 'bg-white/10' : 'bg-rhino-600/10'
                          }`}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm opacity-60 italic">
                    Short answer: Think about your response, then proceed.
                  </div>
                )}
              </GlassCard>

              {/* Navigation */}
              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))}
                  disabled={currentQ === 0}
                  className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-30
                    ${theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-rhino-600/5 hover:bg-rhino-600/10'}`}
                >
                  ← Previous
                </button>

                {currentQ === quiz.questions.length - 1 ? (
                  <button onClick={submitQuiz} className="btn-glow">
                    Submit Quiz ✓
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentQ(prev => prev + 1)}
                    className="btn-glow"
                  >
                    Next →
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Results */}
        {showResults && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard className="p-8 text-center mb-6" hover={false}>
              <div className="text-6xl mb-4">
                {score.pct >= 80 ? '🏆' : score.pct >= 60 ? '⭐' : '📚'}
              </div>
              <h2 className="font-display font-bold text-3xl mb-2">Quiz Complete!</h2>
              <div className={`text-5xl font-bold my-4 ${
                score.pct >= 80 ? 'text-emerald-600 dark:text-emerald-400'
                  : score.pct >= 60 ? 'text-yellow-600 dark:text-yellow-400'
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {score.pct}%
              </div>
              <p className="text-sm opacity-60">
                {score.correct} out of {score.total} correct
              </p>
            </GlassCard>

            {/* Answer review */}
            <div className="space-y-3 mb-6">
              {quiz.questions.filter(q => q.type === 'mcq').map((q, i) => {
                const userAns = answers[q.id]
                const isCorrect = userAns === q.correct_answer
                return (
                  <GlassCard key={q.id} className="p-4" hover={false} delay={i * 0.05}>
                    <div className="flex items-start gap-3">
                      <span className={`mt-1 text-lg ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {isCorrect ? '✓' : '✗'}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium mb-1">{q.question}</p>
                        <p className="text-xs opacity-50">
                          Your answer: {q.options[userAns] || 'No answer'} ·
                          Correct: {q.options[q.correct_answer]}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                )
              })}
            </div>

            <div className="text-center">
              <button onClick={resetQuiz} className="btn-glow">
                Take Another Quiz
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
