import { cn } from '../lib/utils'

export function TauruMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-sm font-semibold text-secondary-foreground',
        className,
      )}
    >
      T
    </span>
  )
}