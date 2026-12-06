import * as React from 'react'
import { Megaphone, Search, User, Users } from 'lucide-react'

import { ChatAvatar } from '@/components/messenger/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { contacts } from '@/lib/fixtures'
import { useMessenger } from '@/lib/messenger-store'
import { cn } from '@/lib/utils'

type Mode = 'personal' | 'group' | 'channel'

const MODES: Array<{ id: Mode; label: string; icon: typeof User }> = [
  { id: 'personal', label: 'Личный', icon: User },
  { id: 'group', label: 'Группа', icon: Users },
  { id: 'channel', label: 'Канал', icon: Megaphone },
]

export function NewChatDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (chatId: string) => void
}) {
  const { createChat } = useMessenger()
  const [mode, setMode] = React.useState<Mode>('personal')
  const [query, setQuery] = React.useState('')
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')

  React.useEffect(() => {
    if (!open) {
      setQuery('')
      setTitle('')
      setDescription('')
      setMode('personal')
    }
  }, [open])

  const q = query.trim().toLowerCase().replace(/^@/, '')
  const found = contacts.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.handle.includes(q),
  )

  function finish(id: string) {
    onOpenChange(false)
    onCreated(id)
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (title.trim().length < 2 || mode === 'personal') return
    finish(
      createChat({
        kind: mode,
        title: title.trim(),
        description: description.trim() || undefined,
      }),
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-4 rounded-3xl p-5">
        <DialogHeader>
          <DialogTitle className="font-display">Новый чат</DialogTitle>
          <DialogDescription>
            Напишите другу, соберите группу или запустите свой канал.
          </DialogDescription>
        </DialogHeader>

        <div
          role="radiogroup"
          aria-label="Тип чата"
          className="grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                'flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors motion-reduce:transition-none',
                mode === m.id
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <m.icon className="size-4" />
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'personal' ? (
          <div className="space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Имя или @никнейм"
                aria-label="Поиск контактов"
                className="h-11 rounded-xl pl-9"
              />
            </div>
            <ul className="scrollbar-thin -mx-2 max-h-72 overflow-y-auto">
              {found.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() =>
                      finish(
                        createChat({
                          kind: 'personal',
                          title: c.name,
                          contactId: c.id,
                        }),
                      )
                    }
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-muted"
                  >
                    <ChatAvatar
                      title={c.name}
                      hue={c.hue}
                      online={c.online}
                      className="size-10 text-sm"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {c.name}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">
                        @{c.handle} ·{' '}
                        {c.online ? (
                          <span className="text-primary">в сети</span>
                        ) : (
                          c.lastSeen
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {found.length === 0 ? (
                <li className="px-2 py-8 text-center text-sm text-muted-foreground">
                  Никого не нашли по запросу «{query}»
                </li>
              ) : null}
            </ul>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="chat-title">
                {mode === 'group' ? 'Название группы' : 'Название канала'}
              </Label>
              <Input
                id="chat-title"
                autoFocus
                value={title}
                maxLength={64}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  mode === 'group' ? 'Например, Поход в горы' : 'Например, Мой блог'
                }
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="chat-desc">Описание (необязательно)</Label>
              <Textarea
                id="chat-desc"
                value={description}
                maxLength={200}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  mode === 'group'
                    ? 'О чём эта группа?'
                    : 'Расскажите подписчикам, о чём канал'
                }
                className="min-h-20 rounded-xl"
              />
            </div>
            <Button
              type="submit"
              disabled={title.trim().length < 2}
              className="h-11 w-full rounded-xl font-semibold"
            >
              {mode === 'group' ? 'Создать группу' : 'Создать канал'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
