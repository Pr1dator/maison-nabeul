import { Link } from 'react-router-dom'
import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { dict, lang } = useLang()

  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn('group flex items-center gap-3', className)}
      aria-label={`${dict.brand} — ${dict.nav.home}`}
    >
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-full border border-ink/25 text-[0.6rem] font-semibold tracking-[0.08em] text-ink transition-colors group-hover:border-ink group-hover:bg-accent group-hover:text-accent-ink"
      >
        MN
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-xl tracking-tight text-ink',
            lang === 'ar' && 'font-arabic text-lg',
          )}
        >
          {dict.brand}
        </span>
        <span className="mt-1 text-[0.55rem] font-medium uppercase tracking-[0.2em] text-muted">
          {lang === 'ar' ? 'فخار · نابل' : 'Céramique · Nabeul'}
        </span>
      </span>
    </Link>
  )
}
