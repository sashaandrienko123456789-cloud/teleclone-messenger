import * as React from 'react'
import {
  Outlet,
  createFileRoute,
  useNavigate,
  useParams,
} from '@tanstack/react-router'

import { ChatList } from '@/components/messenger/chat-list'
import { Skeleton } from '@/components/ui/skeleton'
import { useMessenger } from '@/lib/messenger-store'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/chats')({
  head: () => ({ meta: [{ title: 'Чаты · TeleClone' }] }),
  component: ChatsLayout,
})

function ChatsLayout() {
  const { ready, session } = useMessenger()
  const navigate = useNavigate()
  const { chatId } = useParams({ strict: false })

  React.useEffect(() => {
    if (ready && !session) void navigate({ to: '/', replace: true })
  }, [ready, session, navigate])

  if (!ready || !session) return <ChatsSkeleton />

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside
        className={cn(
          'h-full w-full shrink-0 border-r md:w-[360px] lg:w-[400px]',
          chatId ? 'hidden md:block' : 'block',
        )}
      >
        <ChatList activeChatId={chatId} />
      </aside>
      <main
        className={cn(
          'h-full min-w-0 flex-1',
          chatId ? 'block' : 'hidden md:block',
        )}
      >
        <Outlet />
      </main>
    </div>
  )
}

function ChatsSkeleton() {
  return (
    <div className="flex h-dvh bg-background" aria-busy="true">
      <div className="w-full space-y-1 border-r bg-card p-3 md:w-[360px] lg:w-[400px]">
        <Skeleton className="mb-4 h-10 w-40 rounded-xl" />
        <div className="mb-3 flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-1 py-2">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        ))}
      </div>
      <div className="chat-wallpaper hidden flex-1 md:block" />
    </div>
  )
}
