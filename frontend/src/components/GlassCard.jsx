import React from 'react'
import { motion } from 'framer-motion'

/**
 * GlassCard – Reusable glassmorphism card component
 * Features hover lift animation and customizable styling.
 */
export default function GlassCard({
  children,
  className = '',
  hover = true,
  delay = 0,
  onClick,
  ...props
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
      onClick={onClick}
      className={`glass ${hover ? 'glass-hover' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}
