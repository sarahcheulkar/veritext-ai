import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiOutlineClock, HiX, HiPlay, HiPause, HiOutlineCheckCircle } from 'react-icons/hi'

export default function PomodoroTracker() {
  const [isOpen, setIsOpen] = useState(false)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [isBreak, setIsBreak] = useState(false)
  const [showQuestion, setShowQuestion] = useState(false)

  useEffect(() => {
    let interval = null
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1)
      }, 1000)
    } else if (isActive && timeLeft === 0) {
      setIsActive(false)
      if (!isBreak) {
        // Study session over -> trigger break and question
        setIsBreak(true)
        setTimeLeft(5 * 60)
        setShowQuestion(true)
        setIsOpen(true)
        // Play subtle ding
        try { const audio = new Audio('/ding.mp3'); audio.play(); } catch(e) {}
      } else {
        // Break over -> trigger study
        setIsBreak(false)
        setTimeLeft(25 * 60)
      }
    }
    return () => clearInterval(interval)
  }, [isActive, timeLeft, isBreak])

  const toggleTimer = () => setIsActive(!isActive)
  const resetTimer = () => {
    setIsActive(false)
    setIsBreak(false)
    setShowQuestion(false)
    setTimeLeft(25 * 60)
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-accent to-blue-500 text-white shadow-xl shadow-accent/20 flex items-center justify-center z-50 hover:scale-110 transition-transform"
          onClick={() => setIsOpen(true)}
        >
          {isActive ? (
             <div className="text-center">
                <span className="text-xs font-bold font-mono">{formatTime(timeLeft)}</span>
             </div>
          ) : (
             <HiOutlineClock className="text-2xl" />
          )}
        </motion.button>
      )}

      {/* Expanded Widget */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 w-80 bg-rhino-800/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-5 z-50"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold flex items-center gap-2">
                <HiOutlineClock className="text-accent" /> 
                {isBreak ? 'Break Time' : 'Focus Session'}
              </h3>
              <button onClick={() => setIsOpen(false)} className="opacity-50 hover:opacity-100">
                <HiX />
              </button>
            </div>

            {!showQuestion ? (
               <div className="text-center">
                 <div className="font-display font-black text-6xl tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">
                   {formatTime(timeLeft)}
                 </div>
                 <div className="flex justify-center gap-4">
                   <button 
                     onClick={toggleTimer}
                     className="w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center hover:bg-accent-light transition-colors shadow-lg"
                   >
                     {isActive ? <HiPause className="text-xl" /> : <HiPlay className="text-xl ml-1" />}
                   </button>
                   <button 
                     onClick={resetTimer}
                     className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium"
                   >
                     Reset
                   </button>
                 </div>
               </div>
            ) : (
               <div className="text-center animate-in fade-in slide-in-from-bottom-2">
                 <div className="inline-block p-3 rounded-full bg-emerald-500/10 text-emerald-500 mb-3">
                    <HiOutlineCheckCircle className="text-3xl" />
                 </div>
                 <h4 className="font-bold mb-2">Retrieval Practice!</h4>
                 <p className="text-sm opacity-80 mb-4 bg-black/20 p-3 rounded-xl border border-white/5 italic">
                   "What was the main logical fallacy identified in your last Devil's Advocate session?"
                 </p>
                 <button 
                   onClick={() => setShowQuestion(false)}
                   className="w-full py-2 rounded-xl bg-accent text-white font-bold hover:opacity-90"
                 >
                   I remembered it! Start Break
                 </button>
               </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
