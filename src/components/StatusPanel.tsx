import { AlertTriangle, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SkeletonGrid({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[4/5] w-full bg-surface" />
          <div className="mt-3 h-px w-full bg-line" />
          <div className="mt-3 flex justify-between gap-3">
            <div className="h-4 w-1/2 bg-surface" />
            <div className="h-4 w-12 bg-surface" />
          </div>
        </div>
      ))}
    </div>
  )
}

type ErrorPanelProps = {
  title: string
  body?: string
  onRetry?: () => void
  retryLabel: string
  className?: string
}

export function ErrorPanel({ title, body, onRetry, retryLabel, className }: ErrorPanelProps) {
  return (
    <div className={cn('border border-line bg-surface/60 p-8 text-center', className)} role="alert">
      <AlertTriangle aria-hidden="true" className="mx-auto size-5 text-muted" />
      <p className="mt-3 font-display text-xl">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{body}</p> : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-sm transition-colors hover:bg-ink hover:text-canvas"
        >
          <RefreshCw aria-hidden="true" className="size-3.5" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  )
}

export function EmptyPanel({
  title,
  body,
  className,
}: {
  title: string
  body?: string
  className?: string
}) {
  return (
    <div className={cn('border border-dashed border-line px-6 py-16 text-center', className)}>
      <p className="font-display text-2xl">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{body}</p> : null}
    </div>
  )
}
