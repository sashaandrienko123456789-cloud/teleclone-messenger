import * as React from 'react'

import {
  ME,
  autoReplies,
  buildFixtures,
  findContact,
  makeId,
  type Attachment,
  type Chat,
  type ChatKind,
  type Message,
} from '@/lib/fixtures'

/**
 * Client-side messenger state for milestone 1.
 *
 * Session and theme live in localStorage; chats and messages are seeded from
 * `fixtures.ts` and kept in memory. Milestone 2+ swaps the internals of these
 * actions for API calls without changing the hook's shape.
 */

export interface Session {
  name: string
  handle: string
}

type Theme = 'light' | 'dark'

interface MessengerContextValue {
  ready: boolean
  session: Session | null
  theme: Theme
  chats: Chat[]
  messages: Record<string, Message[]>
  typing: Record<string, boolean>
  login: (session: Session) => void
  logout: () => void
  toggleTheme: () => void
  sendMessage: (chatId: string, text: string, attachment?: Attachment) => void
  deleteMessages: (chatId: string, ids: string[]) => void
  clearChat: (chatId: string) => void
  deleteChat: (chatId: string) => void
  markRead: (chatId: string) => void
  togglePin: (chatId: string) => void
  toggleMute: (chatId: string) => void
  createChat: (input: {
    kind: Exclude<ChatKind, 'saved'>
    title: string
    contactId?: string
    description?: string
  }) => string
}

const MessengerContext = React.createContext<MessengerContextValue | null>(
  null,
)

const SESSION_KEY = 'teleclone:session'
const THEME_KEY = 'teleclone:theme'

export function MessengerProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(false)
  const [session, setSession] = React.useState<Session | null>(null)
  const [theme, setTheme] = React.useState<Theme>('light')
  const [chats, setChats] = React.useState<Chat[]>([])
  const [messages, setMessages] = React.useState<Record<string, Message[]>>({})
  const [typing, setTyping] = React.useState<Record<string, boolean>>({})
  const timers = React.useRef<number[]>([])

  React.useEffect(() => {
    const fixtures = buildFixtures(Date.now())
    setChats(fixtures.chats)
    setMessages(fixtures.messages)
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      if (raw) setSession(JSON.parse(raw) as Session)
    } catch {
      // ignore malformed session
    }
    setTheme(
      document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    )
    setReady(true)
    const pending = timers.current
    return () => pending.forEach((t) => window.clearTimeout(t))
  }, [])

  const login = React.useCallback((next: Session) => {
    setSession(next)
    localStorage.setItem(SESSION_KEY, JSON.stringify(next))
  }, [])

  const logout = React.useCallback(() => {
    setSession(null)
    localStorage.removeItem(SESSION_KEY)
    const fixtures = buildFixtures(Date.now())
    setChats(fixtures.chats)
    setMessages(fixtures.messages)
  }, [])

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.classList.toggle('dark', next === 'dark')
      localStorage.setItem(THEME_KEY, next)
      return next
    })
  }, [])

  const appendMessage = React.useCallback((message: Message) => {
    setMessages((prev) => ({
      ...prev,
      [message.chatId]: [...(prev[message.chatId] ?? []), message],
    }))
  }, [])

  const later = React.useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  const sendMessage = React.useCallback(
    (chatId: string, text: string, attachment?: Attachment) => {
      const chat = chats.find((c) => c.id === chatId)
      if (!chat) return
      const id = makeId()
      appendMessage({
        id,
        chatId,
        authorId: ME,
        text,
        attachment,
        sentAt: Date.now(),
        status: chat.kind === 'saved' ? 'read' : 'sent',
        views: chat.kind === 'channel' ? 1 : undefined,
      })
      // Bubble the chat to the top of the list.
      setChats((prev) => [
        ...prev.filter((c) => c.id === chatId),
        ...prev.filter((c) => c.id !== chatId),
      ])

      if (chat.kind === 'saved' || chat.kind === 'channel') return

      // Stubbed "other side": mark read, show typing, then reply.
      const markRead = () =>
        setMessages((prev) => ({
          ...prev,
          [chatId]: (prev[chatId] ?? []).map((m) =>
            m.id === id ? { ...m, status: 'read' } : m,
          ),
        }))
      later(markRead, 900)
      const pool =
        chat.kind === 'group'
          ? autoReplies.group
          : (autoReplies[chat.contactId ?? ''] ?? autoReplies.group)
      later(() => setTyping((t) => ({ ...t, [chatId]: true })), 1300)
      later(() => {
        setTyping((t) => ({ ...t, [chatId]: false }))
        const author =
          chat.kind === 'group'
            ? (['anna', 'dmitry', 'katya', 'ivan', 'oleg'] as const)[
                Math.floor(Math.random() * 5)
              ]
            : (chat.contactId ?? 'anna')
        appendMessage({
          id: makeId(),
          chatId,
          authorId: author,
          text: pool[Math.floor(Math.random() * pool.length)],
          sentAt: Date.now(),
        })
      }, 3000)
    },
    [appendMessage, chats, later],
  )

  const deleteMessages = React.useCallback((chatId: string, ids: string[]) => {
    const set = new Set(ids)
    setMessages((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] ?? []).filter((m) => !set.has(m.id)),
    }))
  }, [])

  const clearChat = React.useCallback((chatId: string) => {
    setMessages((prev) => ({ ...prev, [chatId]: [] }))
  }, [])

  const deleteChat = React.useCallback((chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId))
    setMessages((prev) => {
      const next = { ...prev }
      delete next[chatId]
      return next
    })
  }, [])

  const patchChat = React.useCallback(
    (chatId: string, patch: (c: Chat) => Partial<Chat>) => {
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, ...patch(c) } : c)),
      )
    },
    [],
  )

  const markRead = React.useCallback(
    (chatId: string) => patchChat(chatId, () => ({ unread: 0 })),
    [patchChat],
  )
  const togglePin = React.useCallback(
    (chatId: string) => patchChat(chatId, (c) => ({ pinned: !c.pinned })),
    [patchChat],
  )
  const toggleMute = React.useCallback(
    (chatId: string) => patchChat(chatId, (c) => ({ muted: !c.muted })),
    [patchChat],
  )

  const createChat = React.useCallback<MessengerContextValue['createChat']>(
    ({ kind, title, contactId, description }) => {
      if (kind === 'personal' && contactId) {
        const existing = chats.find(
          (c) => c.kind === 'personal' && c.contactId === contactId,
        )
        if (existing) return existing.id
      }
      const contact = findContact(contactId)
      const id = makeId('c')
      const chat: Chat = {
        id,
        kind,
        title: contact?.name ?? title,
        contactId,
        description,
        hue: contact?.hue ?? Math.floor(Math.random() * 360),
        members: kind === 'personal' ? undefined : 1,
        isOwner: kind === 'channel' ? true : undefined,
        unread: 0,
      }
      setChats((prev) => [chat, ...prev])
      setMessages((prev) => ({ ...prev, [id]: [] }))
      return id
    },
    [chats],
  )

  const value = React.useMemo<MessengerContextValue>(
    () => ({
      ready,
      session,
      theme,
      chats,
      messages,
      typing,
      login,
      logout,
      toggleTheme,
      sendMessage,
      deleteMessages,
      clearChat,
      deleteChat,
      markRead,
      togglePin,
      toggleMute,
      createChat,
    }),
    [
      ready,
      session,
      theme,
      chats,
      messages,
      typing,
      login,
      logout,
      toggleTheme,
      sendMessage,
      deleteMessages,
      clearChat,
      deleteChat,
      markRead,
      togglePin,
      toggleMute,
      createChat,
    ],
  )

  return (
    <MessengerContext.Provider value={value}>
      {children}
    </MessengerContext.Provider>
  )
}

export function useMessenger() {
  const ctx = React.useContext(MessengerContext)
  if (!ctx) throw new Error('useMessenger must be used inside MessengerProvider')
  return ctx
}
