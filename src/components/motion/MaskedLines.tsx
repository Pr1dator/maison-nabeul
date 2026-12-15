import { motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type MaskedLinesProps = {
  lines: string[]
  className?: string
  lineClassName?: string
  delay?: number
  as?: 'h1' | 'h2' | 'p'
}

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * React Bits "Split Text", line by line: each line sits in its own mask and
 * rises into place. With motion off, the text is simply there.
 */
export function MaskedLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  as = 'h1',
}: MaskedLinesProps) {
  const reduce = useReducedMotion()
  const Tag = as === 'h1' ? motion.h1 : as === 'h2' ? motion.h2 : motion.p

  if (reduce) {
    const Static = as
    return (
      <Static className={className}>
        {lines.map((line, index) => (
          <span key={`${line}-${index}`} className={cn('block', lineClassName)}>
            {line}
          </span>
        ))}
      </Static>
    )
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: delay } } }}
    >
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className={cn('block', lineClassName)}
            variants={{
              hidden: { y: '110%' },
              visible: { y: 0, transition: { duration: 1, ease: EASE } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
