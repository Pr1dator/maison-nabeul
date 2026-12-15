import { useId, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

type SealProps = {
  text: string
  className?: string
  duration?: number
}

/** React Bits "Circular Text": letters set on a slow turning circle. */
export function Seal({ text, className, duration = 26 }: SealProps) {
  const pathId = useId().replace(/:/g, '')

  return (
    <div className={cn('group/seal relative grid aspect-square place-items-center', className)}>
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="dz-spin size-full"
        style={{ '--turn': `${duration}s` } as CSSProperties}
      >
        <defs>
          <path id={pathId} d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" fill="none" />
        </defs>
        <text className="fill-current text-[7.6px] font-medium uppercase tracking-[0.24em]">
          <textPath href={`#${pathId}`}>{text}</textPath>
        </text>
      </svg>
      <span aria-hidden="true" className="absolute size-1.5 rounded-full bg-accent" />
    </div>
  )
}
