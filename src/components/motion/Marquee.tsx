import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type MarqueeProps = {
  children: ReactNode
  speedSeconds?: number
  className?: string
  reverse?: boolean
}

/**
 * A running line of words, pure CSS. It pauses on hover and stands still when
 * motion is off (the `data-motion` attribute on <html> stops it).
 */
export function Marquee({ children, speedSeconds = 46, className, reverse = false }: MarqueeProps) {
  return (
    <div className={cn('dz-marquee-wrap overflow-hidden', className)} aria-hidden="true">
      <div
        className="dz-marquee flex w-max flex-nowrap"
        style={{
          ['--speed' as string]: `${speedSeconds}s`,
          ...(reverse ? { animationDirection: 'reverse' as const } : {}),
        }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}
