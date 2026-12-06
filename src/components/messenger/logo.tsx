import { cn } from '@/lib/utils'

/** TeleClone mark: a speech bubble with a lightning notch. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative inline-flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="size-[62%]" fill="none">
        <path
          d="M6 8.5A4.5 4.5 0 0 1 10.5 4h11A4.5 4.5 0 0 1 26 8.5v9a4.5 4.5 0 0 1-4.5 4.5H14l-6 5v-5.3A4.5 4.5 0 0 1 6 17.5v-9Z"
          fill="currentColor"
          opacity="0.95"
        />
        <path
          d="M17.5 7.5 12 14.2h4l-1.5 5.3 5.5-6.7h-4l1.5-5.3Z"
          className="fill-primary"
        />
      </svg>
      <span className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-background bg-spark" />
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn('font-display font-bold tracking-tight', className)}
    >
      Tele<span className="text-primary">Clone</span>
    </span>
  )
}
