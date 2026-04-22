import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'

/**
 * TextAnalyzerPage – Module 1
 * AI text analysis (perplexity, burstiness, AI probability)
 * + text humanization with side-by-side comparison.
 */

const API = '/api'

export default function TextAnalyzerPage() {
  const { theme } = useTheme()
  const [text, setText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [humanized, setHumanized] = useState(null)
  const [loading, setLoading] = useState(false)
  const [humanizing, setHumanizing] = useState(false)

  const handleAnalyze = async () => {
    if (!text.trim()) return
    setLoading(true)
    setAnalysis(null)
    setHumanized(null)
    try {
      const res = await axios.post(`${API}/analyze_text`, { text })
      setAnalysis(res.data)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const handleHumanize = async () => {
    if (!text.trim()) return
    setHumanizing(true)
    try {
      const res = await axios.post(`${API}/humanize`, { text })
      setHumanized(res.data)
      setTimeout(() => {
        document.getElementById('humanized-result')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (err) {
      console.error(err)
    }
    setHumanizing(false)
  }

  // Prepare chart data from analysis results
  const barData = analysis ? [
    { name: 'AI Percentage', value: analysis.ai_probability, fill: '#FF6B6B' },
    { name: 'Human Confidence', value: analysis.human_confidence, fill: '#4ECDC4' },
    { name: 'Perplexity', value: analysis.perplexity, fill: '#a78bfa' },
    { name: 'Burstiness', value: analysis.burstiness, fill: '#8B84FF' },
  ] : []

  const gaugeData = analysis ? [
    { name: 'AI', value: analysis.ai_probability },
    { name: 'Human', value: analysis.human_confidence },
  ] : []

  const GAUGE_COLORS = ['#FF6B6B', '#4ECDC4']

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-medium text-xs mb-4 uppercase tracking-widest">
          AI Ethics Auditor Active
        </div>
        <h1 className="font-display font-bold text-4xl mb-2">
          Ethical Style <span className="text-gradient">Refiner</span>
        </h1>
        <p className={`text-base ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Audit AI content for bias, predictability, and ethical integrity.
        </p>
      </motion.div>

      {/* Text Input Area */}
      <GlassCard className="p-6 mb-6 max-w-4xl mx-auto" hover={false} delay={0.1}>
        <textarea
          className="textarea-glass"
          placeholder="Paste your text here for analysis..."
          value={text}
          onChange={e => setText(e.target.value)}
          rows={8}
        />
        <div className="flex flex-wrap gap-3 mt-4">
          <button
            onClick={handleAnalyze}
            disabled={loading || !text.trim()}
            className="btn-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing...
              </span>
            ) : '🔍 Analyze Text'}
          </button>
          {analysis && (
            <button
              onClick={handleHumanize}
              disabled={humanizing}
              className="btn-outline disabled:opacity-50"
            >
              {humanizing ? 'Humanizing...' : '✨ Humanize Text'}
            </button>
          )}
        </div>
      </GlassCard>

      {/* Analysis Results */}
      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto"
          >
            {/* Verdict Banner */}
            <GlassCard className="p-6 mb-6 text-center" hover={false} delay={0.1}>
              <div className="text-sm uppercase tracking-wider mb-2 opacity-60">Verdict</div>
              <div className={`text-3xl font-display font-bold mb-2
                ${analysis.ai_probability > 70 ? 'text-red-600 dark:text-red-400'
                  : analysis.ai_probability > 40 ? 'text-yellow-600 dark:text-yellow-400'
                  : 'text-emerald-600 dark:text-emerald-400'}`}
              >
                {analysis.verdict}
              </div>
              <div className="text-sm opacity-60">
                Analysis Strength: {analysis.human_confidence > 70 ? 'Strong' : 'Moderate'} · {analysis.word_count} words · {analysis.sentence_count} sentences
              </div>
            </GlassCard>

            {/* Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'AI Percentage', value: `${analysis.ai_probability}%`, color: 'text-red-500' },
                { label: 'Human Confidence', value: `${analysis.human_confidence}%`, color: 'text-emerald-500' },
                { label: 'Perplexity', value: analysis.perplexity, color: 'text-purple-600 dark:text-purple-400' },
                { label: 'Burstiness', value: analysis.burstiness, color: 'text-blue-600 dark:text-blue-400' },
              ].map((m, i) => (
                <GlassCard key={m.label} className="p-4 text-center border-t-2 border-transparent hover:border-accent transition-all" hover={true} delay={0.1 + i * 0.05}>
                  <div className="text-xs uppercase tracking-wider opacity-50 mb-1">{m.label}</div>
                  <div className={`text-2xl font-bold ${m.color}`}>{m.value}</div>
                </GlassCard>
              ))}
            </div>

            {/* Detailed Analysis Sections */}
            {analysis.sections && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {analysis.sections.map((section, idx) => (
                  <GlassCard key={idx} className="p-4" hover={true} delay={0.2 + idx * 0.1}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-lg">{section.title}</h4>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        section.status === 'High' || section.status === 'AI-like' ? 'bg-red-500/20 text-red-400' : 
                        section.status === 'Human-like' || section.status === 'Good' ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {section.status}
                      </span>
                    </div>
                    <div className="text-2xl font-display font-bold text-accent mb-1">{section.value}</div>
                    <p className="text-sm opacity-70 leading-tight">{section.description}</p>
                  </GlassCard>
                ))}
              </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Gauge Chart */}
              <GlassCard className="p-6" hover={false} delay={0.2}>
                <h3 className="font-semibold mb-4 text-center">AI Probability Gauge</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={gaugeData}
                      cx="50%"
                      cy="50%"
                      startAngle={180}
                      endAngle={0}
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {gaugeData.map((_, i) => (
                        <Cell key={i} fill={GAUGE_COLORS[i]} />
                      ))}
                    </Pie>
                    <text
                      x="50%"
                      y="55%"
                      textAnchor="middle"
                      className="text-2xl font-bold"
                      fill={theme === 'dark' ? '#EAE0D3' : '#2B2B5F'}
                    >
                      {analysis.ai_probability}%
                    </text>
                  </PieChart>
                </ResponsiveContainer>
              </GlassCard>

              {/* Bar Chart */}
              <GlassCard className="p-6" hover={false} delay={0.25}>
                <h3 className="font-semibold mb-4 text-center">Analysis Metrics</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                    <XAxis dataKey="name" tick={{ fill: theme === 'dark' ? '#EAE0D3' : '#2B2B5F', fontSize: 11 }} />
                    <YAxis tick={{ fill: theme === 'dark' ? '#EAE0D3' : '#2B2B5F', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: theme === 'dark' ? 'rgba(26, 26, 62, 0.9)' : 'rgba(255,255,255,0.9)',
                        border: 'none',
                        borderRadius: 12,
                        backdropFilter: 'blur(10px)',
                        color: theme === 'dark' ? '#EAE0D3' : '#2B2B5F',
                      }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {barData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Humanized Text Comparison */}
      <AnimatePresence>
        {humanized && (
          <motion.div
            id="humanized-result"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-4xl mx-auto mb-8"
          >
            <h2 className="font-display font-semibold text-xl mb-4 text-center">
              ✨ Humanized Comparison
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassCard className="p-5" hover={false} delay={0.1}>
                <div className="text-xs uppercase tracking-wider opacity-50 mb-3">Original Text</div>
                <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-whiterock-200/70' : 'text-rhino-500'}`}>
                  {humanized.original}
                </p>
              </GlassCard>
              <GlassCard className="p-5" hover={false} delay={0.15}>
                <div className="text-xs uppercase tracking-wider opacity-50 mb-3">Humanized Text</div>
                <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-whiterock-100' : 'text-rhino-700'}`}>
                  {humanized.humanized}
                </p>
                <div className="mt-3 text-xs flex flex-wrap gap-3">
                  <span className="opacity-50">{humanized.changes_made} changes made</span>
                  <span className="text-emerald-400 font-bold">Humanity Score: {humanized.humanity_score}%</span>
                  <span className="text-blue-400 font-bold">Plagiarism Risk: {humanized.ai_plagiarism_risk}</span>
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
