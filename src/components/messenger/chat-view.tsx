import * as React from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CheckSquare,
  Eye,
  FileText,
  Megaphone,
  MoreVertical,
  Pin,
  PinOff,
  Trash2,
  X,
} from 'lucide-react'

import { ChatAvatar } from '@/components/messenger/avatar'
import { Composer } from '@/components/messenger/composer'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ME, findContact, type Chat, type Message } from '@/lib/fixtures'
import {
  formatClock,
  formatCount,
  formatDayLabel,
  formatSize,
  membersLabel,
  plural,
  sameDay,
} from '@/lib/format'
import { useMessenger } from '@/lib/messenger-store'
import { cn } from '@/lib/utils'

type Confirm =
  | { kind: 'selected' }
  | { kind: 'clear' }
  | { kind: 'chat' }
  | null

export function ChatView({
  chatId,
  highlightId,
}: {
  chatId: string
  highlightId?: string
}) {
  const {
    chats,
    messages,
    typing,
    markRead,
    togglePin,
    toggleMute,
    deleteMessages,
    clearChat,
    deleteChat,
  } = useMessenger()
  const navigate = useNavigate()
  const chat = chats.find((c) => c.id === chatId)
  const list = React.useMemo(() => messages[chatId] ?? [], [messages, chatId])
  const isTyping = !!typing[chatId]

  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [confirm, setConfirm] = React.useState<Confirm>(null)
  const [flash, setFlash] = React.useState<string | undefined>(highlightId)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const didInitialScroll = React.useRef(false)

  const selecting = selected.size > 0
  const canSelect = !!chat && (chat.kind !== 'channel' || !!chat.isOwner)

  React.useEffect(() => {
    if (chat && chat.unread > 0) markRead(chat.id)
  }, [chat, markRead])

  // Keep the newest message in view; jump to a search hit on first render.
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (!didInitialScroll.current) {
      didInitialScroll.current = true
      const target = highlightId
        ? el.querySelector<HTMLElement>(`[data-message-id="${highlightId}"]`)
        : null
      if (target) target.scrollIntoView({ block: 'center' })
      else el.scrollTop = el.scrollHeight
      return
    }
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [list.length, isTyping, highlightId])

  React.useEffect(() => {
    if (!flash) return
    const t = window.setTimeout(() => setFlash(undefined), 2200)
    return () => window.clearTimeout(t)
  }, [flash])

  React.useEffect(() => {
    if (!selecting) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(new Set())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selecting])

  if (!chat) {
    return (
      <div className="chat-wallpaper flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="rounded-3xl bg-card/85 px-6 py-8 backdrop-blur">
          <h2 className="font-display text-lg font-bold">Чат не найден</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Возможно, он был удалён.
          </p>
          <Button asChild className="mt-4 rounded-xl">
            <Link to="/chats">К списку чатов</Link>
          </Button>
        </div>
      </div>
    )
  }

  const contact = findContact(chat.contactId)
  const subtitle =
    chat.kind === 'saved'
      ? 'облачное хранилище'
      : chat.kind === 'personal'
        ? isTyping
          ? 'печатает…'
          : contact?.online
            ? 'в сети'
            : (contact?.lastSeen ?? 'был(а) недавно')
        : isTyping
          ? 'кто-то печатает…'
          : membersLabel(chat.members ?? 1, chat.kind)
  const subtitleActive =
    isTyping || (chat.kind === 'personal' && contact?.online)

  function toggleSelect(id: string) {
    if (!canSelect) return
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function runConfirm() {
    if (!chat || !confirm) return
    if (confirm.kind === 'selected') {
      deleteMessages(chat.id, [...selected])
      setSelected(new Set())
    } else if (confirm.kind === 'clear') {
      clearChat(chat.id)
    } else {
      deleteChat(chat.id)
      void navigate({ to: '/chats' })
    }
    setConfirm(null)
  }

  const confirmCopy = (() => {
    if (!confirm) return null
    if (confirm.kind === 'selected') {
      const n = selected.size
      return {
        title: `Удалить ${n} ${plural(n, ['сообщение', 'сообщения', 'сообщений'])}?`,
        body:
          chat.kind === 'saved'
            ? 'Они исчезнут из вашего облачного хранилища.'
            : 'Сообщения будут удалены из этого чата.',
        action: 'Удалить',
      }
    }
    if (confirm.kind === 'clear')
      return {
        title: 'Очистить историю?',
        body: `Все сообщения в «${chat.title}» будут удалены.`,
        action: 'Очистить',
      }
    return {
      title:
        chat.kind === 'channel'
          ? 'Покинуть канал?'
          : chat.kind === 'group'
            ? 'Покинуть группу?'
            : 'Удалить чат?',
      body: `Чат «${chat.title}» пропадёт из списка.`,
      action: chat.kind === 'personal' ? 'Удалить' : 'Покинуть',
    }
  })()

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-card/95 px-2 backdrop-blur sm:px-3">
        {selecting ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => setSelected(new Set())}
              aria-label="Отменить выбор"
            >
              <X />
            </Button>
            <span className="flex-1 font-semibold">
              Выбрано: {selected.size}
            </span>
            <Button
              variant="ghost"
              className="rounded-full text-destructive hover:text-destructive"
              onClick={() => setConfirm({ kind: 'selected' })}
            >
              <Trash2 />
              Удалить
            </Button>
          </>
        ) : (
          <>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full md:hidden"
            >
              <Link to="/chats" aria-label="Назад к чатам">
                <ArrowLeft />
              </Link>
            </Button>
            <ChatAvatar
              title={chat.title}
              hue={chat.hue}
              kind={chat.kind}
              online={contact?.online}
              className="size-10 text-sm"
            />
            <div className="min-w-0 flex-1">
              <h1 className="flex items-center gap-1.5 truncate leading-tight font-bold">
                <span className="truncate">{chat.title}</span>
                {chat.muted ? (
                  <BellOff className="size-3.5 shrink-0 text-muted-foreground" />
                ) : null}
              </h1>
              <p
                className={cn(
                  'truncate text-[13px]',
                  subtitleActive ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {subtitle}
              </p>
            </div>
            {chat.kind === 'saved' && list.length > 0 ? (
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setConfirm({ kind: 'clear' })}
                aria-label="Очистить хранилище"
              >
                <Trash2 />
              </Button>
            ) : null}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label="Действия с чатом"
                >
                  <MoreVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                {canSelect && list.length > 0 ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      setSelected(new Set([list[list.length - 1].id]))
                    }
                  >
                    <CheckSquare />
                    Выбрать сообщения
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onSelect={() => togglePin(chat.id)}>
                  {chat.pinned ? <PinOff /> : <Pin />}
                  {chat.pinned ? 'Открепить' : 'Закрепить'}
                </DropdownMenuItem>
                {chat.kind !== 'saved' ? (
                  <DropdownMenuItem onSelect={() => toggleMute(chat.id)}>
                    {chat.muted ? <Bell /> : <BellOff />}
                    {chat.muted ? 'Включить звук' : 'Без звука'}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                {canSelect ? (
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={list.length === 0}
                    onSelect={() => setConfirm({ kind: 'clear' })}
                  >
                    <Trash2 />
                    Очистить историю
                  </DropdownMenuItem>
                ) : null}
                {chat.kind !== 'saved' ? (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setConfirm({ kind: 'chat' })}
                  >
                    <X />
                    {chat.kind === 'personal' ? 'Удалить чат' : 'Покинуть'}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="chat-wallpaper scrollbar-thin flex-1 overflow-y-auto"
        aria-live="polite"
      >
        <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-end px-2 py-3 sm:px-4">
          {list.length === 0 ? (
            <EmptyChat chat={chat} />
          ) : (
            list.map((m, i) => {
              const prev = list[i - 1]
              const next = list[i + 1]
              const newDay = !prev || !sameDay(prev.sentAt, m.sentAt)
              const firstOfRun =
                newDay || !prev || prev.authorId !== m.authorId
              const lastOfRun =
                !next ||
                next.authorId !== m.authorId ||
                !sameDay(next.sentAt, m.sentAt)
              return (
                <React.Fragment key={m.id}>
                  {newDay ? <DaySeparator ts={m.sentAt} /> : null}
                  <MessageBubble
                    chat={chat}
                    message={m}
                    firstOfRun={firstOfRun}
                    lastOfRun={lastOfRun}
                    selected={selected.has(m.id)}
                    selecting={selecting}
                    flash={flash === m.id}
                    onToggle={() => toggleSelect(m.id)}
                  />
                </React.Fragment>
              )
            })
          )}
          {isTyping ? <TypingBubble /> : null}
        </div>
      </div>

      {!selecting ? <Composer chat={chat} /> : null}

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>{confirmCopy?.title}</DialogTitle>
            <DialogDescription>{confirmCopy?.body}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Отмена</Button>
            </DialogClose>
            <Button variant="destructive" onClick={runConfirm}>
              {confirmCopy?.action}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function DaySeparator({ ts }: { ts: number }) {
  return (
    <div className="sticky top-2 z-[1] my-2 flex justify-center">
      <span className="rounded-full bg-foreground/45 px-3 py-0.5 text-xs font-semibold text-background backdrop-blur dark:bg-card/80 dark:text-foreground">
        {formatDayLabel(ts)}
      </span>
    </div>
  )
}

function EmptyChat({ chat }: { chat: Chat }) {
  const saved = chat.kind === 'saved'
  return (
    <div className="m-auto max-w-xs rounded-3xl bg-card/85 px-6 py-7 text-center shadow-sm backdrop-blur">
      <ChatAvatar
        title={chat.title}
        hue={chat.hue}
        kind={chat.kind}
        className="mx-auto mb-3 size-16 text-xl"
      />
      <h2 className="font-display font-bold">
        {saved ? 'Ваше облачное хранилище' : 'Сообщений пока нет'}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {saved
          ? 'Сохраняйте заметки, ссылки и файлы через 📎 — они всегда под рукой.'
          : chat.kind === 'channel'
            ? 'Опубликуйте первый пост для подписчиков.'
            : 'Напишите первым — например, «Привет! 👋»'}
      </p>
    </div>
  )
}

function TypingBubble() {
  return (
    <div className="mt-1 flex animate-bubble">
      <span className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-bubble-in px-4 py-3 shadow-sm">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="typing-dot size-1.5 rounded-full bg-muted-foreground"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
        <span className="sr-only">печатает</span>
      </span>
    </div>
  )
}

function MessageBubble({
  chat,
  message,
  firstOfRun,
  lastOfRun,
  selected,
  selecting,
  flash,
  onToggle,
}: {
  chat: Chat
  message: Message
  firstOfRun: boolean
  lastOfRun: boolean
  selected: boolean
  selecting: boolean
  flash: boolean
  onToggle: () => void
}) {
  const isChannel = chat.kind === 'channel'
  const outgoing = !isChannel && message.authorId === ME
  const author = findContact(message.authorId)
  const showAuthor = chat.kind === 'group' && !outgoing && firstOfRun
  const showGroupAvatar = chat.kind === 'group' && !outgoing
  const pressTimer = React.useRef<number | undefined>(undefined)
  const longPressed = React.useRef(false)

  function startPress(e: React.PointerEvent) {
    if (selecting || e.button !== 0) return
    longPressed.current = false
    pressTimer.current = window.setTimeout(() => {
      pressTimer.current = undefined
      longPressed.current = true
      onToggle()
      if ('vibrate' in navigator) navigator.vibrate?.(15)
    }, 450)
  }
  function cancelPress() {
    if (pressTimer.current) window.clearTimeout(pressTimer.current)
    pressTimer.current = undefined
  }

  return (
    <div
      data-message-id={message.id}
      onClick={() => {
        if (longPressed.current) {
          longPressed.current = false
          return
        }
        if (selecting) onToggle()
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        if (longPressed.current) return
        onToggle()
      }}
      onPointerDown={startPress}
      onPointerUp={cancelPress}
      onPointerLeave={cancelPress}
      onPointerCancel={cancelPress}
      className={cn(
        'group/msg -mx-2 flex items-end gap-2 rounded-xl px-2 transition-colors motion-reduce:transition-none sm:-mx-4 sm:px-4',
        firstOfRun ? 'mt-2' : 'mt-0.5',
        outgoing ? 'justify-end' : 'justify-start',
        selecting && 'cursor-pointer',
        selected && 'bg-primary/15',
        flash && 'bg-spark/30',
      )}
    >
      {selecting ? (
        <span
          className={cn(
            'mb-2 flex size-5 shrink-0 items-center justify-center self-end rounded-full border-2 transition-colors motion-reduce:transition-none',
            outgoing && 'order-first mr-auto',
            selected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground/50 bg-card',
          )}
          aria-hidden="true"
        >
          {selected ? <Check className="size-3" strokeWidth={3} /> : null}
        </span>
      ) : null}

      {showGroupAvatar ? (
        lastOfRun && author ? (
          <ChatAvatar
            title={author.name}
            hue={author.hue}
            className="size-8 text-xs"
          />
        ) : (
          <span className="w-8 shrink-0" />
        )
      ) : null}

      <div
        className={cn(
          'animate-bubble relative max-w-[min(85%,34rem)] px-3 pt-1.5 pb-1.5 shadow-sm select-text',
          isChannel && 'w-full max-w-[34rem] px-3.5 pt-2.5',
          outgoing
            ? 'bg-bubble-out text-bubble-out-foreground'
            : 'bg-bubble-in text-bubble-in-foreground',
          'rounded-2xl',
          outgoing && lastOfRun && 'rounded-br-md',
          !outgoing && lastOfRun && 'rounded-bl-md',
        )}
      >
        {isChannel && firstOfRun ? (
          <p className="mb-1 flex items-center gap-1.5 text-sm font-bold text-primary">
            <Megaphone className="size-3.5" />
            {chat.title}
          </p>
        ) : null}
        {showAuthor && author ? (
          <p
            className="mb-0.5 text-[13px] font-bold"
            style={{ color: `oklch(0.6 0.17 ${author.hue})` }}
          >
            {author.name}
          </p>
        ) : null}

        {message.attachment ? (
          <AttachmentView
            attachment={message.attachment}
            outgoing={outgoing}
          />
        ) : null}

        {message.text ? (
          <p className="text-[15px] leading-[1.35] break-words whitespace-pre-wrap">
            {message.text}
            {/* spacer so the timestamp never overlaps text */}
            <span
              className={cn(
                'inline-block',
                isChannel ? 'w-24' : outgoing ? 'w-[4.25rem]' : 'w-11',
              )}
              aria-hidden="true"
            />
          </p>
        ) : null}

        {!message.text ? <div className="h-4" aria-hidden="true" /> : null}

        <span
          className={cn(
            'absolute right-2.5 bottom-1.5 flex items-center gap-1 text-[11px] leading-none',
            outgoing
              ? 'text-bubble-out-foreground/75'
              : 'text-muted-foreground',
            message.attachment?.previewUrl &&
              !message.text &&
              'rounded-full bg-black/45 px-1.5 py-1 text-white',
          )}
        >
          {isChannel && message.views !== undefined ? (
            <span className="flex items-center gap-0.5">
              <Eye className="size-3" />
              {formatCount(message.views)}
            </span>
          ) : null}
          <time dateTime={new Date(message.sentAt).toISOString()}>
            {formatClock(message.sentAt)}
          </time>
          {outgoing && chat.kind !== 'saved' ? (
            message.status === 'read' ? (
              <CheckCheck className="size-3.5" aria-label="Прочитано" />
            ) : (
              <Check className="size-3.5" aria-label="Отправлено" />
            )
          ) : null}
        </span>
      </div>
    </div>
  )
}

function AttachmentView({
  attachment,
  outgoing,
}: {
  attachment: NonNullable<Message['attachment']>
  outgoing: boolean
}) {
  if (attachment.previewUrl) {
    return (
      <img
        src={attachment.previewUrl}
        alt={attachment.name}
        className="-mx-1.5 mt-0.5 mb-1.5 max-h-80 w-[calc(100%+0.75rem)] max-w-none rounded-xl object-cover"
      />
    )
  }
  return (
    <div className="my-1 flex items-center gap-3 pr-2">
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-full',
          outgoing
            ? 'bg-bubble-out-foreground/20 text-bubble-out-foreground'
            : 'bg-primary text-primary-foreground',
        )}
      >
        <FileText className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">
          {attachment.name}
        </span>
        <span
          className={cn(
            'block text-xs',
            outgoing ? 'text-bubble-out-foreground/70' : 'text-muted-foreground',
          )}
        >
          {formatSize(attachment.size)}
        </span>
      </span>
    </div>
  )
}
