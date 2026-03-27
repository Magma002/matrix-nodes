'use client'

import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import { useEffect, useState, useRef, ReactNode } from 'react'

// Massive 3D Card Component
interface Massive3DCardProps {
  children: ReactNode
  intensity?: number
  glowColor?: string
  className?: string
}

export function Massive3DCard({ 
  children, 
  intensity = 10, 
  glowColor = '#22c55e', 
  className = '' 
}: Massive3DCardProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    
    setMousePosition({ x: x - 0.5, y: y - 0.5 })
  }

  return (
    <motion.div
      ref={cardRef}
      className={`massive-3d-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setMousePosition({ x: 0, y: 0 })
      }}
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
      animate={{
        rotateX: isHovered ? mousePosition.y * intensity : 0,
        rotateY: isHovered ? mousePosition.x * intensity : 0,
        scale: isHovered ? 1.02 : 1,
        boxShadow: isHovered 
          ? `0 20px 60px -10px ${glowColor}40, 0 0 0 1px ${glowColor}20`
          : '0 0 0 0px transparent'
      }}
      transition={{
        type: 'spring',
        damping: 20,
        stiffness: 300,
        duration: 0.3
      }}
    >
      {children}
    </motion.div>
  )
}

// Massive Particle System
interface MassiveParticleSystemProps {
  particleCount?: number
  colors?: string[]
  className?: string
}

export function MassiveParticleSystem({ 
  particleCount = 20, 
  colors = ['#22c55e', '#3b82f6'], 
  className = '' 
}: MassiveParticleSystemProps) {
  const particles = Array.from({ length: particleCount }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    duration: Math.random() * 3 + 2
  }))

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            filter: 'blur(1px)'
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.random() * 20 - 10, 0],
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.5, 1]
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: Math.random() * 2
          }}
        />
      ))}
    </div>
  )
}

// Massive Morphing Background
interface MassiveMorphingBackgroundProps {
  className?: string
}

export function MassiveMorphingBackground({ className = '' }: MassiveMorphingBackgroundProps) {
  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            'radial-gradient(circle at 20% 20%, #22c55e20 0%, transparent 50%)',
            'radial-gradient(circle at 80% 80%, #3b82f620 0%, transparent 50%)',
            'radial-gradient(circle at 40% 60%, #8b5cf620 0%, transparent 50%)',
            'radial-gradient(circle at 60% 40%, #22c55e20 0%, transparent 50%)'
          ]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            'conic-gradient(from 0deg, transparent, #22c55e10, transparent)',
            'conic-gradient(from 90deg, transparent, #3b82f610, transparent)',
            'conic-gradient(from 180deg, transparent, #8b5cf610, transparent)',
            'conic-gradient(from 270deg, transparent, #22c55e10, transparent)'
          ]
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'linear'
        }}
      />
    </div>
  )
}

// Massive Text Reveal
interface MassiveTextRevealProps {
  children: string
  animationType?: 'slideUp' | 'slideLeft' | 'slideRight' | 'fade'
  staggerDelay?: number
  className?: string
}

export function MassiveTextReveal({ 
  children, 
  animationType = 'slideUp', 
  staggerDelay = 0.05,
  className = '' 
}: MassiveTextRevealProps) {
  const words = children.split(' ')
  
  const getVariants = () => {
    switch (animationType) {
      case 'slideLeft':
        return {
          hidden: { opacity: 0, x: -20 },
          visible: { opacity: 1, x: 0 }
        }
      case 'slideRight':
        return {
          hidden: { opacity: 0, x: 20 },
          visible: { opacity: 1, x: 0 }
        }
      case 'fade':
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1 }
        }
      default:
        return {
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0 }
        }
    }
  }

  const variants = getVariants()

  return (
    <span className={className}>
      {words.map((word, index) => (
        <motion.span
          key={index}
          variants={variants}
          initial="hidden"
          animate="visible"
          transition={{
            duration: 0.6,
            delay: index * staggerDelay,
            ease: [0.25, 0.46, 0.45, 0.94]
          }}
          className="inline-block mr-1"
        >
          {word}
        </motion.span>
      ))}
    </span>
  )
}

// Massive Scroll Progress
export function MassiveScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  const progressColor = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444']
  )

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 origin-left z-50"
      style={{ 
        scaleX,
        backgroundColor: progressColor
      }}
      animate={{
        boxShadow: [
          '0 0 10px #22c55e',
          '0 0 20px #3b82f6',
          '0 0 15px #8b5cf6',
          '0 0 10px #22c55e'
        ]
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    />
  )
}

// Massive Loader
interface MassiveLoaderProps {
  isLoading: boolean
  onComplete?: () => void
}

export function MassiveLoader({ isLoading, onComplete }: MassiveLoaderProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!isLoading) return

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(() => onComplete?.(), 500)
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 100)

    return () => clearInterval(interval)
  }, [isLoading, onComplete])

  if (!isLoading) return null

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="text-center">
          <motion.div
            className="relative w-32 h-32 mx-auto mb-8"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <div className="absolute inset-0 border-4 border-green-500/20 rounded-full" />
            <motion.div
              className="absolute inset-0 border-4 border-transparent border-t-green-500 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-2 border-4 border-transparent border-t-blue-500 rounded-full"
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
          
          <motion.div
            className="text-2xl font-bold text-white mb-4"
            animate={{
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            Loading Experience...
          </motion.div>
          
          <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-500 to-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          
          <motion.div
            className="text-sm text-gray-400 mt-2"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            {Math.round(progress)}%
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}