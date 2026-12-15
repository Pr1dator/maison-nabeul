import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function LangSwitcher({ className }: { className?: string }) {
  const { lang, toggleLang, dict } = useLang()

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={dict.ui.langSwitch}
      title={dict.ui.langSwitch}
      className={cn(
        'inline-flex h-10 items-center rounded-full border border-line px-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-surface',
        className,
      )}
    >
      <span className={cn(lang === 'fr' ? 'text-ink' : 'text-muted')}>FR</span>
      <span aria-hidden="true" className="mx-1.5 h-3 w-px bg-line" />
      <span className={cn('font-arabic', lang === 'ar' ? 'text-ink' : 'text-muted')}>ع</span>
    </button>
  )
}
