import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import {
  HiOutlineDocumentSearch,
  HiOutlineDocumentText,
  HiOutlineLightningBolt,
  HiOutlineAcademicCap,
  HiOutlineChartBar,
  HiOutlineGlobe,
  HiOutlineFire,
  HiOutlineMicrophone,
} from 'react-icons/hi'

/**
 * HomePage – Landing page
 * Hero section + feature cards that link to each module.
 */

const features = [
  {
    title: 'Ethical Style Refiner',
    description: 'Improve writing clarity and readability while maintaining academic integrity. Refine AI-generated text without losing essence.',
    icon: HiOutlineDocumentSearch,
    path: '/refiner',
    gradient: 'from-purple-500 to-indigo-600',
  },
  {
    title: 'Document QA',
    description: 'Upload PDFs and ask questions. Get AI-powered answers from your study material.',
    icon: HiOutlineDocumentText,
    path: '/document-qa',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Flashcard Generator',
    description: 'Automatically generate flashcards from any text. Study with flip-card animations.',
    icon: HiOutlineLightningBolt,
    path: '/flashcards',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    title: 'Quiz Generator',
    description: 'Create MCQ and short answer quizzes from your notes. Get instant feedback and scores.',
    icon: HiOutlineAcademicCap,
    path: '/quiz',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    title: 'Study Planner & Analytics',
    description: 'Track your learning progress with animated charts. Set goals and maintain streaks.',
    icon: HiOutlineChartBar,
    path: '/planner',
    gradient: 'from-pink-500 to-rose-500',
  },
  {
    title: 'AI Ethics Lab',
    description: 'Explore the moral framework of AI. Learn about bias, hallucinations, and data sovereignty.',
    icon: HiOutlineGlobe,
    path: '/ethics',
    gradient: 'from-blue-600 to-indigo-700',
  },
  {
    title: 'Devil\'s Advocate',
    description: 'A critical thinking sandbox. Test your arguments against aggressive AI counter-points to find logical fallacies.',
    icon: HiOutlineFire,
    path: '/devils-advocate',
    gradient: 'from-orange-500 to-red-600',
  },
  {
    title: 'Local Transcription',
    description: 'Upload audio lectures for private, on-device transcription and summarization.',
    icon: HiOutlineMicrophone,
    path: '/transcription',
    gradient: 'from-emerald-500 to-teal-600',
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { theme } = useTheme()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      {/* Ethical Privacy Auditor - Demo Polish */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex justify-center mb-8"
      >
        <div className="glass px-4 py-2 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase border-emerald-500/20 bg-emerald-500/5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          <span className="opacity-70">Ethical Framework:</span>
          <span className="text-emerald-500">Active</span>
          <span className="mx-2 opacity-20">|</span>
          <span className="opacity-70 text-[10px]">Private On-Device Processing (MPS)</span>
        </div>
      </motion.div>

      {/* Hero Section */}
      <div className="text-center pt-8 pb-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ 
            duration: 0.8, 
            delay: 0.1,
            type: "spring",
            stiffness: 100 
          }}
        >
          <h1 className="font-display font-extrabold text-6xl md:text-8xl tracking-tight mb-4">
            Veri<span className="text-gradient-animate">Text</span>{' '}
            <span className="text-gradient">AI</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className={`text-xl md:text-2xl font-light max-w-2xl mx-auto mb-8
            ${theme === 'dark' ? 'text-whiterock-200/70' : 'text-rhino-400'}`}
        >
          Your Intelligent Academic Co-Pilot
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className={`text-base md:text-lg font-light max-w-xl mx-auto
            ${theme === 'dark' ? 'text-whiterock-300/50' : 'text-rhino-300'}`}
        >
          Leverage deep-learning to analyze writing, generate structured study materials, and visualize knowledge in real-time.
        </motion.p>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto pb-16">
        {features.map((feature, index) => (
          <GlassCard
            key={feature.path}
            delay={0.15 * index + 0.3}
            onClick={() => navigate(feature.path)}
            className="p-6 group"
          >
            {/* Icon */}
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient}
                flex items-center justify-center mb-4 shadow-lg
                group-hover:shadow-xl transition-shadow duration-300`}
            >
              <feature.icon className="text-white text-2xl" />
            </div>

            {/* Title */}
            <h3 className="font-display font-semibold text-lg mb-2">
              {feature.title}
            </h3>

            {/* Ethical Context (Tooltip style) */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-emerald-500/10 text-emerald-500 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold uppercase tracking-tighter">
                Ethics Mode
              </div>
            </div>

            {/* Description */}
            <p className={`text-sm leading-relaxed
              ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}
            >
              {feature.description}
            </p>

            {/* Arrow indicator */}
            <div className={`mt-4 flex items-center gap-1 text-sm font-medium text-accent
              opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
            >
              Open module
              <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
            </div>
          </GlassCard>
        ))}
      </div>
    </motion.div>
  )
}
