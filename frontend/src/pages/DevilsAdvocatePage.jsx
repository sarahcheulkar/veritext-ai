import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import ReactMarkdown from 'react-markdown'
import { HiOutlineFire, HiOutlineChatAlt2 } from 'react-icons/hi'

const API = '/api'

export default function DevilsAdvocatePage() {
  const { theme } = useTheme()
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleCritique = async () => {
    if (!text.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const res = await axios.post(`${API}/devils_advocate`, { text })
      setResult(res.data)
    } catch (err) {
      console.error(err)
      setResult({ critique: 'Error connecting to the Devil\'s Advocate engine.', fallacies: [] })
    }
    setLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-block px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 font-bold text-xs mb-4 uppercase tracking-widest flex items-center gap-2 justify-center mx-auto w-max">
          <HiOutlineFire className="text-lg" /> Critical Thinking Sandbox
        </div>
        <h1 className="font-display font-black text-5xl mb-4 tracking-tight leading-tight">
          Devil's <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">Advocate</span>
        </h1>
        <p className={`text-base max-w-2xl mx-auto ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Paste your essay, thesis, or argument. The AI will aggressively test your logic, point out confirmation bias, and present counter-arguments you haven't considered.
        </p>
      </motion.div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Argument Input */}
        <div className="flex flex-col gap-4">
          <GlassCard className="p-6 h-full flex flex-col" hover={false} delay={0.1}>
            <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <HiOutlineChatAlt2 className="text-red-500" /> Your Argument
            </h3>
            <textarea
              className="textarea-glass flex-1 min-h-[300px] mb-4"
              placeholder="E.g., 'Artificial Intelligence should be heavily regulated immediately because it poses an existential threat to humanity...'"
              value={text}
              onChange={e => setText(e.target.value)}
            />
            <button
              onClick={handleCritique}
              disabled={loading || !text.trim()}
              className="w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all
                         bg-gradient-to-r from-red-600 to-orange-600 hover:opacity-90 disabled:opacity-50"
            >
              {loading ? 'Analyzing Logic...' : 'Challenge My Idea'}
            </button>
          </GlassCard>
        </div>

        {/* AI Critique */}
        <div className="flex flex-col gap-4">
          <GlassCard className="p-6 h-full border border-red-500/10 bg-red-500/5 relative overflow-hidden" hover={false} delay={0.2}>
            {!result && !loading && (
               <div className="flex h-full flex-col items-center justify-center opacity-40 text-center p-8">
                 <HiOutlineFire className="text-6xl mb-4" />
                 <p className="font-medium text-lg">Awaiting your thesis.</p>
                 <p className="text-sm">Prepare to be challenged.</p>
               </div>
            )}

            {loading && (
               <div className="flex h-full items-center justify-center">
                 <div className="w-12 h-12 rounded-full border-4 border-red-500 border-r-transparent animate-spin" />
               </div>
            )}

            <AnimatePresence>
              {result && !loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col h-full"
                >
                  <h3 className="font-display font-semibold text-lg mb-6 text-red-500 flex items-center gap-2">
                    <HiOutlineFire /> The Critique
                  </h3>
                  
                  {/* Fallacies Tags */}
                  {result.fallacies && result.fallacies.length > 0 && (
                     <div className="mb-6 flex flex-wrap gap-2">
                        {result.fallacies.map((f, i) => (
                           <span key={i} className="px-3 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold uppercase tracking-widest border border-red-500/30">
                              ⚠️ {f}
                           </span>
                        ))}
                     </div>
                  )}

                  <div className={`prose prose-sm max-w-none ${theme === 'dark' ? 'prose-invert' : ''}`}>
                    <ReactMarkdown>{result.critique}</ReactMarkdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        </div>
      </div>
    </motion.div>
  )
}
