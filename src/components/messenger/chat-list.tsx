import * as React from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  BellOff,
  FileText,
  LogOut,
  Megaphone,
  Moon,
  Pencil,
  Pin,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react'

import { ChatAvatar } from '@/components/messenger/avatar'
import { Wordmark } from '@/components/messenger/logo'
import { NewChatDialog } from '@/components/messenger/new-chat-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ME, findContact, type Chat, type Message } from '@/lib/fixtures'
import { formatListTime } from '@/lib/format'
import { useMessenger } from '@/lib/messenger-store'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'personal' | 'group' | 'channel'

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'personal', label: 'Личные' },
  { id: 'group', label: 'Группы' },
  { id: 'channel', label: 'Каналы' },
]

function lastOf(list: Message[] | undefined) {
  return list && list.length > 0 ? list[list.length - 1] : undefined
}

export function ChatList({ activeChatId }: { activeChatId?: string }) {
  const { chats, messages, typing, session, theme, toggleTheme, logout } =
    useMessenger()
  const navigate = useNavigate()
  const [filter, setFilter] = React.useState<Filter>('all')
  const [searching, setSearching] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [newChatOpen, setNewChatOpen] = React.useState(false)
  const [logoutOpen, setLogoutOpen] = React.useState(false)
  const searchRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (searching) searchRef.current?.focus()
  }, [searching])

  const sorted = React.useMemo(() => {
    return [...chats].sort((a, b) => {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1
      if (a.kind === 'saved' && a.pinned && b.pinned) return -1
      if (b.kind === 'saved' && a.pinned && b.pinned) return 1
      const ta = lastOf(messages[a.id])?.sentAt ?? 0
      const tb = lastOf(messages[b.id])?.sentAt ?? 0
      return tb - ta
    })
  }, [chats, messages])

  const unreadBy = React.useMemo(() => {
    const counts: Record<Filter, number> = {
      all: 0,
      personal: 0,
      group: 0,
      channel: 0,
    }
    for (const c of chats) {
      if (c.unread === 0 || c.muted) continue
      counts.all += 1
      if (c.kind !== 'saved') counts[c.kind] += 1
    }
    return counts
  }, [chats])

  const q = query.trim().toLowerCase()
  const visible = sorted.filter((c) => {
    if (filter !== 'all' && c.kind !== filter) return false
    if (!q) return true
    return (
      c.title.toLowerCase().includes(q) ||
      (c.handle ?? findContact(c.contactId)?.handle ?? '')
        .toLowerCase()
        .includes(q)
    )
  })

  const messageHits = React.useMemo(() => {
    if (!q) return []
    const hits: Array<{ chat: Chat; message: Message }> = []
    for (const chat of chats) {
      for (const message of messages[chat.id] ?? []) {
        if (message.text.toLowerCase().includes(q))
          hits.push({ chat, message })
      }
    }
    return hits.sort((a, b) => b.message.sentAt - a.message.sentAt).slice(0, 30)
  }, [q, chats, messages])

  function closeSearch() {
    setSearching(false)
    setQuery('')
  }

  return (
    <div className="relative flex h-full flex-col bg-card">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-1 border-b px-3">
        {searching ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={closeSearch}
              aria-label="Закрыть поиск"
            >
              <ArrowLeft />
            </Button>
            <div className="relative flex-1">
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && closeSearch()}
                placeholder="Поиск чатов и сообщений"
                aria-label="Поиск"
                className="h-10 w-full rounded-full bg-muted px-4 pr-9 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Очистить"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-1">
              <Wordmark className="text-xl" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => setSearching(true)}
              aria-label="Поиск"
            >
              <Search />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => setLogoutOpen(true)}
              aria-label="Выйти"
            >
              <LogOut />
            </Button>
          </>
        )}
      </header>

      {/* Filters */}
      <nav
        aria-label="Папки чатов"
        className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto border-b px-3 py-2"
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors motion-reduce:transition-none',
              filter === f.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {f.label}
            {unreadBy[f.id] > 0 ? (
              <span
                className={cn(
                  'min-w-5 rounded-full px-1.5 text-[11px] leading-5',
                  filter === f.id
                    ? 'bg-primary-foreground/20'
                    : 'bg-muted-foreground/15',
                )}
              >
                {unreadBy[f.id]}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      {/* List */}
      <div className="scrollbar-thin flex-1 overflow-y-auto pb-24">
        {visible.length > 0 ? (
          <ul className="p-1.5">
            {visible.map((chat) => (
              <li key={chat.id}>
                <ChatRow
                  chat={chat}
                  last={lastOf(messages[chat.id])}
                  typing={!!typing[chat.id]}
                  active={chat.id === activeChatId}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center px-8 py-16 text-center text-muted-foreground">
            <Search className="mb-3 size-8 opacity-50" />
            <p className="font-medium text-foreground">
              {q ? 'Ничего не найдено' : 'Здесь пока пусто'}
            </p>
            <p className="mt-1 text-sm">
              {q
                ? 'Попробуйте другой запрос'
                : 'Нажмите ✎, чтобы начать новый чат'}
            </p>
          </div>
        )}

        {messageHits.length > 0 ? (
          <section className="px-1.5 pb-4">
            <h2 className="px-3 pt-3 pb-1 text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Сообщения
            </h2>
            <ul>
              {messageHits.map(({ chat, message }) => (
                <li key={message.id}>
                  <Link
                    to="/chats/$chatId"
                    params={{ chatId: chat.id }}
                    search={{ m: message.id }}
                    onClick={closeSearch}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-muted"
                  >
                    <ChatAvatar
                      title={chat.title}
                      hue={chat.hue}
                      kind={chat.kind}
                      className="size-10 text-sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-semibold">
                          {chat.title}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatListTime(message.sentAt)}
                        </span>
                      </span>
                      <Highlight
                        text={message.text}
                        query={q}
                        className="block truncate text-sm text-muted-foreground"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {/* Compose FAB */}
      <Button
        onClick={() => setNewChatOpen(true)}
        aria-label="Новый чат"
        className="absolute right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] size-14 rounded-2xl shadow-xl shadow-primary/30"
      >
        <Pencil className="size-6" />
      </Button>

      <NewChatDialog
        open={newChatOpen}
        onOpenChange={setNewChatOpen}
        onCreated={(chatId) =>
          void navigate({ to: '/chats/$chatId', params: { chatId } })
        }
      />

      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Выйти из TeleClone?</DialogTitle>
            <DialogDescription>
              Вы вошли как {session?.name} (@{session?.handle}). Чтобы
              вернуться, снова введите имя и никнейм.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Отмена</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                setLogoutOpen(false)
                logout()
                void navigate({ to: '/' })
              }}
            >
              Выйти
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ChatRow({
  chat,
  last,
  typing,
  active,
}: {
  chat: Chat
  last?: Message
  typing: boolean
  active: boolean
}) {
  const contact = findContact(chat.contactId)
  let prefix = ''
  if (last && chat.kind !== 'channel' && chat.kind !== 'saved') {
    if (last.authorId === ME) prefix = 'Вы: '
    else if (chat.kind === 'group')
      prefix = `${findContact(last.authorId)?.name.split(' ')[0] ?? ''}: `
  }
  const preview = last
    ? last.text || last.attachment?.name || ''
    : chat.kind === 'saved'
      ? 'облачное хранилище'
      : 'Нет сообщений'

  return (
    <Link
      to="/chats/$chatId"
      params={{ chatId: chat.id }}
      className={cn(
        'group flex items-center gap-3 rounded-2xl px-2.5 py-2 transition-colors motion-reduce:transition-none',
        active
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-muted active:bg-muted',
      )}
    >
      <ChatAvatar
        title={chat.title}
        hue={chat.hue}
        kind={chat.kind}
        online={contact?.online}
        className={cn(active && 'ring-2 ring-primary-foreground/40 rounded-full')}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          {chat.kind === 'group' ? (
            <Users className="size-3.5 shrink-0 opacity-70" />
          ) : chat.kind === 'channel' ? (
            <Megaphone className="size-3.5 shrink-0 opacity-70" />
          ) : null}
          <span className="truncate font-semibold">{chat.title}</span>
          {chat.muted ? (
            <BellOff className="size-3.5 shrink-0 opacity-50" />
          ) : null}
          <span
            className={cn(
              'ml-auto shrink-0 pl-2 text-xs',
              active ? 'text-primary-foreground/80' : 'text-muted-foreground',
            )}
          >
            {last ? formatListTime(last.sentAt) : ''}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span
            className={cn(
              'flex min-w-0 flex-1 items-center gap-1 truncate text-sm',
              active ? 'text-primary-foreground/85' : 'text-muted-foreground',
            )}
          >
            {typing ? (
              <span className={cn(!active && 'text-primary')}>печатает…</span>
            ) : (
              <>
                {prefix ? (
                  <span className={cn(!active && 'text-foreground/80')}>
                    {prefix}
                  </span>
                ) : null}
                {last?.attachment ? (
                  <FileText className="size-3.5 shrink-0" />
                ) : null}
                <span className="truncate">{preview}</span>
              </>
            )}
          </span>
          {chat.unread > 0 ? (
            <span
              className={cn(
                'min-w-5 shrink-0 rounded-full px-1.5 text-center text-xs leading-5 font-bold',
                active
                  ? 'bg-primary-foreground text-primary'
                  : chat.muted
                    ? 'bg-muted-foreground/40 text-background'
                    : 'bg-primary text-primary-foreground',
              )}
            >
              {chat.unread}
            </span>
          ) : chat.pinned ? (
            <Pin
              className={cn(
                'size-3.5 shrink-0 rotate-45',
                active ? 'opacity-80' : 'text-muted-foreground',
              )}
            />
          ) : null}
        </span>
      </span>
    </Link>
  )
}

function Highlight({
  text,
  query,
  className,
}: {
  text: string
  query: string
  className?: string
}) {
  const idx = text.toLowerCase().indexOf(query)
  if (idx < 0 || !query) return <span className={className}>{text}</span>
  const start = Math.max(0, idx - 20)
  return (
    <span className={className}>
      {start > 0 ? '…' : ''}
      {text.slice(start, idx)}
      <mark className="rounded bg-primary/20 px-0.5 text-foreground">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </span>
  )
}
