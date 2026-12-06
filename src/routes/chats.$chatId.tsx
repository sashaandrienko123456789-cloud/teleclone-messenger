import { createFileRoute } from '@tanstack/react-router'

import { ChatView } from '@/components/messenger/chat-view'

export const Route = createFileRoute('/chats/$chatId')({
  validateSearch: (search: Record<string, unknown>): { m?: string } => ({
    m: typeof search.m === 'string' ? search.m : undefined,
  }),
  component: ChatRoute,
})

function ChatRoute() {
  const { chatId } = Route.useParams()
  const { m } = Route.useSearch()
  return <ChatView key={chatId} chatId={chatId} highlightId={m} />
}
