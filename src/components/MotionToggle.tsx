import { Sparkles } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { useMotionPrefs } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Turns page animation on or off, whatever the system setting says. */
export function MotionToggle({ className }: { className?: string }) {
  const { motionOn, toggleMotion } = useMotionPrefs()
  const { dict } = useLang()
  const label = motionOn ? dict.ui.motionOff : dict.ui.motionOn

  return (
    <button
      type="button"
      onClick={toggleMotion}
      aria-label={label}
      title={label}
      aria-pressed={motionOn}
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-surface',
        className,
      )}
    >
      <Sparkles
        aria-hidden="true"
        className={cn('size-4 transition-colors', motionOn ? 'text-ink' : 'text-muted')}
      />
    </button>
  )
}
