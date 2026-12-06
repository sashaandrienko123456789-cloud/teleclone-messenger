import { createFileRoute } from '@tanstack/react-router'

import { LogoMark } from '@/components/messenger/logo'
import { useMessenger } from '@/lib/messenger-store'

export const Route = createFileRoute('/chats/')({
  component: NoChatSelected,
})

function NoChatSelected() {
  const { session } = useMessenger()
  return (
    <div className="chat-wallpaper flex h-full items-center justify-center p-6">
      <div className="max-w-xs rounded-3xl bg-card/80 px-6 py-8 text-center shadow-sm backdrop-blur">
        <LogoMark className="mx-auto mb-4 size-14 rounded-2xl" />
        <h2 className="font-display text-lg font-bold">
          {session ? `Привет, ${session.name.split(' ')[0]}!` : 'TeleClone'}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Выберите чат слева или нажмите ✎, чтобы начать новый разговор.
        </p>
      </div>
    </div>
  )
}
