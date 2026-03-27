'use client'

import { motion, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import { useEffect, useState, useRef, ReactNode } from 'react'

// Massive Magnetic Effect
interface MassiveMagneticProps {
  children: ReactNode
  strength?: number
  className?: string
}

export function MassiveMagnetic({ children, strength = 0.2, className = '' }: MassiveMagneticProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springX = useSpring(mouseX, { stiffness: 150, damping: 15 })
  const springY = useSpring(mouseY, { stiffness: 150, damping: 15 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return

    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    const deltaX = (e.clientX - centerX) * strength
    const deltaY = (e.clientY - centerY) * strength

    mouseX.set(deltaX)
    mouseY.set(deltaY)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={`massive-magnetic ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        x: springX,
        y: springY
      }}
    >
      {children}
    </motion.div>
  )
}

// Massive Ripple Effect
interface MassiveRippleProps {
  children: ReactNode
  rippleColor?: string
  className?: string
}

export function MassiveRipple({ children, rippleColor = '#22c55e', className = '' }: MassiveRippleProps) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([])
  const ref = useRef<HTMLDivElement>(null)

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return

    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newRipple = {
      id: Date.now(),
      x,
      y
    }

    setRipples(prev => [...prev, newRipple])

    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id))
    }, 1000)
  }

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      onClick={handleClick}
    >
      {children}
      {ripples.map(ripple => (
        <motion.div
          key={ripple.id}
          className="absolute pointer-events-none rounded-full"
          style={{
            left: ripple.x,
            top: ripple.y,
            backgroundColor: rippleColor,
            opacity: 0.3
          }}
          initial={{
            width: 0,
            height: 0,
            x: 0,
            y: 0,
            opacity: 0.6
          }}
          animate={{
            width: 300,
            height: 300,
            x: -150,
            y: -150,
            opacity: 0
          }}
          transition={{
            duration: 1,
            ease: 'easeOut'
          }}
        />
      ))}
    </div>
  )
}

// Massive Glitch Effect
interface MassiveGlitchProps {
  children: ReactNode
  intensity?: number
  triggerOnHover?: boolean
  className?: string
}

export function MassiveGlitch({ 
  children, 
  intensity = 2, 
  triggerOnHover = false, 
  className = '' 
}: MassiveGlitchProps) {
  const [isGlitching, setIsGlitching] = useState(false)

  useEffect(() => {
    if (triggerOnHover) return

    const interval = setInterval(() => {
      setIsGlitching(true)
      setTimeout(() => setIsGlitching(false), 200)
    }, 3000 + Math.random() * 2000)

    return () => clearInterval(interval)
  }, [triggerOnHover])

  const glitchVariants = {
    normal: {
      x: 0,
      textShadow: 'none',
      filter: 'none'
    },
    glitch: {
      x: [0, -intensity, intensity, 0],
      textShadow: [
        'none',
        `${intensity}px 0 #ff0000, -${intensity}px 0 #00ffff`,
        `${intensity}px 0 #00ffff, -${intensity}px 0 #ff0000`,
        'none'
      ],
      filter: [
        'none',
        'hue-rotate(90deg)',
        'hue-rotate(180deg)',
        'none'
      ]
    }
  }

  return (
    <motion.span
      className={`inline-block ${className}`}
      variants={glitchVariants}
      animate={isGlitching ? 'glitch' : 'normal'}
      transition={{
        duration: 0.2,
        times: [0, 0.3, 0.7, 1]
      }}
      onMouseEnter={() => triggerOnHover && setIsGlitching(true)}
      onMouseLeave={() => triggerOnHover && setIsGlitching(false)}
    >
      {children}
    </motion.span>
  )
}

// Massive Cursor Follower
export function MassiveCursorFollower() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isVisible, setIsVisible] = useState(false)

  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)

  const springX = useSpring(cursorX, { stiffness: 100, damping: 20 })
  const springY = useSpring(cursorY, { stiffness: 100, damping: 20 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
      setIsVisible(true)
    }

    const handleMouseLeave = () => {
      setIsVisible(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [cursorX, cursorY])

  if (!isVisible) return null

  return (
    <>
      {/* Main cursor */}
      <motion.div
        className="fixed pointer-events-none z-50 w-8 h-8 border-2 border-green-500 rounded-full mix-blend-difference"
        style={{
          left: springX,
          top: springY,
          x: -16,
          y: -16
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.7, 1, 0.7]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
      
      {/* Trail cursor */}
      <motion.div
        className="fixed pointer-events-none z-40 w-4 h-4 bg-green-500/30 rounded-full"
        style={{
          left: mousePosition.x,
          top: mousePosition.y,
          x: -8,
          y: -8
        }}
        animate={{
          scale: [0.5, 1, 0.5]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
    </>
  )
}

// Massive Floating Elements
interface MassiveFloatingElementsProps {
  count?: number
  className?: string
}

export function MassiveFloatingElements({ count = 10, className = '' }: MassiveFloatingElementsProps) {
  const elements = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 20 + 10,
    duration: Math.random() * 10 + 5,
    delay: Math.random() * 5
  }))

  return (
    <div className={`fixed inset-0 pointer-events-none overflow-hidden ${className}`}>
      {elements.map((element) => (
        <motion.div
          key={element.id}
          className="absolute rounded-full bg-gradient-to-br from-green-500/10 to-blue-500/10 backdrop-blur-sm"
          style={{
            left: `${element.x}%`,
            top: `${element.y}%`,
            width: element.size,
            height: element.size
          }}
          animate={{
            y: [0, -100, 0],
            x: [0, Math.random() * 50 - 25, 0],
            rotate: [0, 360],
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.8, 0.3]
          }}
          transition={{
            duration: element.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: element.delay
          }}
        />
      ))}
    </div>
  )
}

// Massive Parallax Container
interface MassiveParallaxProps {
  children: ReactNode
  speed?: number
  className?: string
}

export function MassiveParallax({ children, speed = 0.5, className = '' }: MassiveParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  })

  const y = useTransform(scrollYProgress, [0, 1], [0, speed * 100])

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ y }}
    >
      {children}
    </motion.div>
  )
}