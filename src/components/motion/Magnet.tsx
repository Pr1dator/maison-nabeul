import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type MagnetProps = {
  children: ReactNode
  className?: string
  strength?: number
}

/** React Bits "Magnet": the child leans toward the pointer, a few pixels. */
export function Magnet({ children, className, strength = 0.22 }: MagnetProps) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.4 })
  const y = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.4 })

  if (reduce) return <div className={className}>{children}</div>

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !box.current) return
    const rect = box.current.getBoundingClientRect()
    const offsetX = event.clientX - (rect.left + rect.width / 2)
    const offsetY = event.clientY - (rect.top + rect.height / 2)
    rawX.set(offsetX * strength)
    rawY.set(offsetY * strength)
    setActive(true)
  }

  function reset() {
    rawX.set(0)
    rawY.set(0)
    setActive(false)
  }

  return (
    <motion.div
      ref={box}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className={cn(active && 'will-change-transform', className)}
    >
      {children}
    </motion.div>
  )
}
