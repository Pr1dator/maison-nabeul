import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type TrailItem = { id: number; x: number; y: number; src: string; alt: string; turn: number }

type ImageTrailProps = {
  images: Array<{ src: string; alt: string }>
  className?: string
}

/**
 * React Bits "Image Trail": small product photos appear where the pointer
 * passes, then fade. Pointer only — touch and reduced motion get nothing.
 */
export function ImageTrail({ images, className }: ImageTrailProps) {
  const reduce = useReducedMotion()
  const [items, setItems] = useState<TrailItem[]>([])
  const lastSpawn = useRef(0)
  const counter = useRef(0)

  if (reduce || images.length === 0) {
    return <div aria-hidden="true" className={cn('pointer-events-none', className)} />
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const now = performance.now()
    if (now - lastSpawn.current < 110) return
    lastSpawn.current = now

    const box = event.currentTarget.getBoundingClientRect()
    const image = images[counter.current % images.length]
    counter.current += 1
    if (!image) return

    const item: TrailItem = {
      id: counter.current,
      x: event.clientX - box.left,
      y: event.clientY - box.top,
      src: image.src,
      alt: image.alt,
      turn: (Math.random() - 0.5) * 14,
    }

    setItems((current) => [...current.slice(-4), item])
  }

  return (
    <div
      aria-hidden="true"
      onPointerMove={handleMove}
      className={cn('pointer-events-auto absolute inset-0 z-10 hidden md:block', className)}
    >
      <AnimatePresence>
        {items.map((item) => (
          <motion.figure
            key={item.id}
            initial={{ opacity: 0, scale: 0.55, rotate: item.turn - 8 }}
            animate={{ opacity: 1, scale: 1, rotate: item.turn }}
            exit={{ opacity: 0, scale: 0.9, rotate: item.turn + 6 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() =>
              window.setTimeout(() => {
                setItems((current) => current.filter((entry) => entry.id !== item.id))
              }, 900)
            }
            style={{ left: item.x, top: item.y }}
            className="pointer-events-none absolute w-24 -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-canvas shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] md:w-28"
          >
            <img src={item.src} alt="" className="h-24 w-full object-cover md:h-28" />
          </motion.figure>
        ))}
      </AnimatePresence>
    </div>
  )
}
