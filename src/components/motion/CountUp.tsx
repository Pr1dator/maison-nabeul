import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { useReducedMotion } from '@/lib/motion'

type CountUpProps = {
  to: number
  duration?: number
  suffix?: string
  className?: string
}

/** Rolls a number up once, when it enters the screen. */
export function CountUp({ to, duration = 1.4, suffix = '', className }: CountUpProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [value, setValue] = useState(reduce ? to : 0)

  useEffect(() => {
    if (reduce) {
      setValue(to)
      return
    }
    if (!inView) return

    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - start) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(to * eased))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [inView, to, duration, reduce])

  return (
    <span ref={ref} className={className}>
      {new Intl.NumberFormat('fr-TN').format(value)}
      {suffix}
    </span>
  )
}
