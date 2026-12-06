import { Bookmark } from 'lucide-react'

import type { ChatKind } from '@/lib/fixtures'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

interface ChatAvatarProps {
  title: string
  hue: number
  kind?: ChatKind
  online?: boolean
  className?: string
}

export function ChatAvatar({
  title,
  hue,
  kind,
  online,
  className,
}: ChatAvatarProps) {
  return (
    <span className={cn('relative inline-flex shrink-0 size-12', className)}>
      <span
        className="flex size-full items-center justify-center rounded-full text-[0.95em] font-bold text-white select-none"
        style={{
          background:
            kind === 'saved'
              ? 'var(--primary)'
              : `linear-gradient(140deg, oklch(0.74 0.15 ${hue}), oklch(0.56 0.18 ${(hue + 25) % 360}))`,
        }}
        aria-hidden="true"
      >
        {kind === 'saved' ? (
          <Bookmark className="size-[45%] fill-current" />
        ) : (
          initials(title)
        )}
      </span>
      {online ? (
        <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-card bg-emerald-500" />
      ) : null}
    </span>
  )
}
