import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, AreaChart, Area
} from 'recharts'
import {
  HiOutlineAcademicCap, HiOutlineLightningBolt,
  HiOutlineChartBar, HiOutlineFire, HiOutlinePlus,
  HiOutlineCheck, HiOutlineTrash
} from 'react-icons/hi'

/**
 * StudyPlannerPage – Module 5
 * Analytics dashboard + goal management + study streak tracker.
 */

const API = '/api'

export default function StudyPlannerPage() {
  const { theme } = useTheme()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [newGoal, setNewGoal] = useState('')
  const [addingGoal, setAddingGoal] = useState(false)

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(`${API}/study_analytics`)
      setAnalytics(res.data)
    } catch (err) {
      console.error(err)
      // Provide fallback empty data
      setAnalytics({
        overview: {
          quizzes_attempted: 0,
          flashcards_studied: 0,
          accuracy_rate: 0,
          study_streak: 0,
          avg_quiz_score: 0,
          total_study_sessions: 0,
          analyses_performed: 0,
        },
        weekly_data: [],
        topic_mastery: [],
        goals: [],
        recent_quizzes: [],
        recent_sessions: [],
      })
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const handleAddGoal = async () => {
    if (!newGoal.trim()) return
    setAddingGoal(true)
    try {
      await axios.post(`${API}/add_goal`, { title: newGoal })
      setNewGoal('')
      fetchAnalytics()
    } catch (err) {
      console.error(err)
    }
    setAddingGoal(false)
  }

  const handleCompleteGoal = async (id) => {
    try {
      await axios.post(`${API}/complete_goal`, { goal_id: id })
      fetchAnalytics()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteGoal = async (id) => {
    try {
      await axios.post(`${API}/delete_goal`, { goal_id: id })
      fetchAnalytics()
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="relative z-10 page-container flex items-center justify-center">
        <svg className="animate-spin h-10 w-10 text-accent" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  const overview = analytics?.overview || {}
  const weeklyData = analytics?.weekly_data || []
  const goals = analytics?.goals || []
  const topicMastery = analytics?.topic_mastery || []

  const statCards = [
    { label: 'Quizzes Taken', value: overview.quizzes_attempted, icon: HiOutlineAcademicCap, color: 'text-purple-600 dark:text-purple-400' },
    { label: 'Cards Studied', value: overview.flashcards_studied, icon: HiOutlineLightningBolt, color: 'text-amber-600 dark:text-amber-400' },
    { label: 'Accuracy Rate', value: `${overview.accuracy_rate}%`, icon: HiOutlineChartBar, color: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Study Streak', value: `${overview.study_streak} days`, icon: HiOutlineFire, color: 'text-red-600 dark:text-red-400' },
  ]

  const chartTextColor = theme === 'dark' ? '#EAE0D3' : '#2B2B5F'
  const chartGridColor = theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
  const tooltipStyle = {
    background: theme === 'dark' ? 'rgba(26, 26, 62, 0.9)' : 'rgba(255,255,255,0.9)',
    border: 'none',
    borderRadius: 12,
    backdropFilter: 'blur(10px)',
    color: chartTextColor,
  }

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
          Study <span className="text-gradient">Planner</span>
        </h1>
        <p className={`text-base ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Track your progress and set learning goals
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 max-w-5xl mx-auto">
        {statCards.map((stat, i) => (
          <GlassCard key={stat.label} className="p-5" hover={false} delay={0.05 * i}>
            <stat.icon className={`text-2xl ${stat.color} mb-2`} />
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs opacity-50 mt-1">{stat.label}</div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto mb-8">
        {/* Weekly Activity Chart */}
        <GlassCard className="p-6" hover={false} delay={0.15}>
          <h3 className="font-semibold mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6C63FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey="day" tick={{ fill: chartTextColor, fontSize: 11 }} />
              <YAxis tick={{ fill: chartTextColor, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="total_activities" stroke="#6C63FF" fill="url(#actGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Performance Chart */}
        <GlassCard className="p-6" hover={false} delay={0.2}>
          <h3 className="font-semibold mb-4">Quiz Performance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey="day" tick={{ fill: chartTextColor, fontSize: 11 }} />
              <YAxis tick={{ fill: chartTextColor, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="avg_score" fill="#6C63FF" radius={[6, 6, 0, 0]} />
              <Bar dataKey="quizzes" fill="#a78bfa" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto mb-8">
        {/* Topic Mastery */}
        <GlassCard className="p-6" hover={false} delay={0.25}>
          <h3 className="font-semibold mb-4">Topic Mastery</h3>
          {topicMastery.length > 0 ? (
            <div className="space-y-4">
              {topicMastery.map((t, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize">{t.topic}</span>
                    <span className="opacity-60">{t.mastery}%</span>
                  </div>
                  <div className={`w-full h-2 rounded-full ${theme === 'dark' ? 'bg-white/10' : 'bg-rhino-600/10'}`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${t.mastery}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className={`h-full rounded-full ${
                        t.mastery >= 80 ? 'bg-emerald-400'
                          : t.mastery >= 50 ? 'bg-yellow-400'
                          : 'bg-red-400'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm opacity-50 text-center py-8">
              Take some quizzes to see topic mastery data.
            </p>
          )}
        </GlassCard>

        {/* Goals / Task Checklist */}
        <GlassCard className="p-6" hover={false} delay={0.3}>
          <h3 className="font-semibold mb-4">Study Goals</h3>

          {/* Add goal input */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="input-glass flex-1"
              placeholder="Add a study goal..."
              value={newGoal}
              onChange={e => setNewGoal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddGoal()}
            />
            <button
              onClick={handleAddGoal}
              disabled={addingGoal || !newGoal.trim()}
              className="btn-glow px-3 disabled:opacity-50"
            >
              <HiOutlinePlus className="text-lg" />
            </button>
          </div>

          {/* Goals list */}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {goals.length > 0 ? goals.map((goal) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200
                  ${theme === 'dark' ? 'bg-white/5' : 'bg-rhino-600/5'}`}
              >
                <button
                  onClick={() => handleCompleteGoal(goal.id)}
                  className={`w-6 h-6 rounded-md flex items-center justify-center text-xs border transition-all
                    ${goal.completed
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : theme === 'dark'
                        ? 'border-white/20 hover:border-accent'
                        : 'border-rhino-600/20 hover:border-accent'
                    }`}
                >
                  {goal.completed && <HiOutlineCheck />}
                </button>
                <span
                  className={`flex-1 text-sm ${goal.completed ? 'line-through opacity-50' : ''}`}
                >
                  {goal.title}
                </span>
                <button
                  onClick={() => handleDeleteGoal(goal.id)}
                  className="p-1 rounded hover:bg-red-500/20 text-red-400/60 hover:text-red-400 transition-all"
                >
                  <HiOutlineTrash className="text-sm" />
                </button>
              </motion.div>
            )) : (
              <p className="text-sm opacity-50 text-center py-6">
                Add your first study goal to get started!
              </p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Additional Stats */}
      <div className="max-w-5xl mx-auto">
        <GlassCard className="p-6" hover={false} delay={0.35}>
          <h3 className="font-semibold mb-4">Session Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">{overview.avg_quiz_score}</div>
              <div className="text-xs opacity-50 mt-1">Avg Quiz Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{overview.total_study_sessions}</div>
              <div className="text-xs opacity-50 mt-1">Total Sessions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{overview.analyses_performed}</div>
              <div className="text-xs opacity-50 mt-1">Analyses Done</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{goals.filter(g => g.completed).length}/{goals.length}</div>
              <div className="text-xs opacity-50 mt-1">Goals Complete</div>
            </div>
          </div>
        </GlassCard>
      </div>
    </motion.div>
  )
}
