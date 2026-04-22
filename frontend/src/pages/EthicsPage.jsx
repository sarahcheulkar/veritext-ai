import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import { 
  HiOutlineShieldCheck, 
  HiOutlineExclamation, 
  HiOutlineLightBulb,
  HiOutlineGlobe
} from 'react-icons/hi'

/**
 * EthicsPage – AI Ethics Lab
 * Educational resource on AI Hallucinations, Bias, Privacy, and Social Impact.
 */
export default function EthicsPage() {
  const { theme } = useTheme()

  const ethicsSections = [
    {
      title: 'Hallucinations & Fact-Checking',
      icon: HiOutlineExclamation,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
      content: 'Large Language Models (LLMs) are predictive engines, not search engines. They can "hallucinate"—generating confident but factually incorrect information. Always verify AI output against primary sources using our "Evidence QA" tool.'
    },
    {
      title: 'Data Privacy & Local Sovereignty',
      icon: HiOutlineShieldCheck,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      content: 'VeriText AI uses local Apple Silicon (MPS) acceleration. Your documents and queries are processed entirely on your hardware. No data is sent to central servers for training, protecting your intellectual property and privacy.'
    },
    {
      title: 'The Mirror of Bias',
      icon: HiOutlineLightBulb,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      content: 'AI models inherit biases from their training datasets. This can lead to cultural insensitivity or non-neutral language. Use the Ethical Style Refiner to audit content for potential subjective bias before publishing.'
    },
    {
      title: 'Environmental & Social Impact',
      icon: HiOutlineGlobe,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      content: 'Massive AI models consume significant electrical power. By using optimized, smaller models (like Qwen-0.5B), we reduce our carbon footprint while maintaining high-quality academic assistance.'
    }
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      <div className="text-center mb-16 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="inline-block px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent font-medium text-xs mb-4 uppercase tracking-widest">
            AI Ethics Laboratory
          </div>
          <h1 className="font-display font-black text-5xl mb-6 tracking-tight">
            The Ethics of <span className="text-gradient">Intelligence</span>
          </h1>
          <p className={`text-lg leading-relaxed ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
            Understanding the moral framework behind modern AI is as important as using the tools themselves. 
            VeriText AI is designed with Transparency, Privacy, and Neutrality as core pillars.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto pb-20">
        {ethicsSections.map((section, idx) => (
          <GlassCard key={idx} className="p-8 flex flex-col items-start gap-4" delay={0.1 * idx}>
            <div className={`w-12 h-12 rounded-xl ${section.bg} flex items-center justify-center`}>
              <section.icon className={`text-2xl ${section.color}`} />
            </div>
            <h2 className="text-2xl font-display font-bold">{section.title}</h2>
            <p className={`leading-relaxed ${theme === 'dark' ? 'text-whiterock-200/70' : 'text-rhino-500'}`}>
              {section.content}
            </p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="max-w-4xl mx-auto p-10 text-center relative overflow-hidden mb-20" hover={false} delay={0.5}>
         <div className="absolute top-0 right-0 p-4 opacity-10">
            <HiOutlineShieldCheck size={120} />
         </div>
         <h3 className="text-2xl font-bold mb-4">Ethical Use Declaration</h3>
         <p className="mb-8 opacity-70">
            This tool is intended to assist in learning and clarity, not to replace original thought or enable plagiarism. 
            Responsible AI use requires human oversight and critical engagement.
         </p>
         <div className="flex justify-center gap-4">
            <div className="px-6 py-2 rounded-full border border-accent/30 text-accent text-sm font-bold">
               VERIFIED ON-DEVICE ENCRYPTION
            </div>
            <div className="px-6 py-2 rounded-full bg-accent text-white text-sm font-bold shadow-lg shadow-accent/20">
               ACADEMIC INTEGRITY MODE: ON
            </div>
         </div>
      </GlassCard>
    </motion.div>
  )
}
