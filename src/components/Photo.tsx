import { useState } from 'react'
import { CircleDashed } from 'lucide-react'
import { cn } from '@/lib/utils'

type PhotoProps = {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  priority?: boolean
  sizes?: string
}

/** Local `/images/x.jpg` files also exist as `x.webp`: try the light one first. */
function toWebp(src: string): string {
  if (!src.startsWith('/images/')) return src
  return src.replace(/\.(jpe?g|png)$/i, '.webp')
}

/**
 * Lazy image that tries the WebP version first, falls back to the JPEG, then to
 * a labelled placeholder: the grid never collapses when a file is missing.
 */
export function Photo({ src, alt, className, imgClassName, priority = false, sizes }: PhotoProps) {
  const webp = toWebp(src)
  const [current, setCurrent] = useState(webp)
  const [failed, setFailed] = useState(false)

  function handleError() {
    if (current !== src) {
      setCurrent(src)
      return
    }
    setFailed(true)
  }

  return (
    <div className={cn('relative overflow-hidden bg-mist/70 dark:bg-white/5', className)}>
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-mist via-surface to-canvas p-4 text-center">
          <CircleDashed aria-hidden="true" className="size-6 text-muted" />
          <span className="max-w-[22ch] text-[0.7rem] leading-snug text-muted">{alt}</span>
        </div>
      ) : (
        <img
          src={current}
          alt={alt}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={handleError}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      )}
    </div>
  )
}
