import * as React from 'react'
import { FileText, Paperclip, SendHorizontal, Volume2, VolumeX, X } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import type { Attachment, Chat } from '@/lib/fixtures'
import { formatSize } from '@/lib/format'
import { useMessenger } from '@/lib/messenger-store'

const MAX_FILE_BYTES = 50 * 1024 * 1024

export function Composer({ chat }: { chat: Chat }) {
  const { sendMessage, toggleMute } = useMessenger()
  const [text, setText] = React.useState('')
  const [attachment, setAttachment] = React.useState<Attachment | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const textRef = React.useRef<HTMLTextAreaElement>(null)

  // Auto-grow the textarea up to ~6 lines.
  React.useLayoutEffect(() => {
    const el = textRef.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`
  }, [text])

  if (chat.kind === 'channel' && !chat.isOwner) {
    return (
      <div className="safe-bottom border-t bg-card px-3 pt-2">
        <Button
          variant="ghost"
          onClick={() => toggleMute(chat.id)}
          className="h-11 w-full rounded-xl font-semibold text-primary hover:text-primary"
        >
          {chat.muted ? <Volume2 /> : <VolumeX />}
          {chat.muted ? 'Включить уведомления' : 'Выключить уведомления'}
        </Button>
      </div>
    )
  }

  const canSend = text.trim().length > 0 || attachment !== null

  function submit() {
    if (!canSend) return
    sendMessage(chat.id, text.trim(), attachment ?? undefined)
    setText('')
    setAttachment(null)
    textRef.current?.focus()
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_FILE_BYTES) {
      toast.error('Файл больше 50 МБ — выберите файл поменьше')
      return
    }
    setAttachment({
      name: file.name,
      size: file.size,
      mime: file.type || 'application/octet-stream',
      previewUrl: file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : undefined,
    })
  }

  const placeholder =
    chat.kind === 'channel'
      ? 'Опубликовать пост…'
      : chat.kind === 'saved'
        ? 'Заметка, ссылка или файл…'
        : 'Сообщение'

  return (
    <div className="safe-bottom border-t bg-card px-2 pt-2 sm:px-3">
      {attachment ? (
        <div className="mx-1 mb-2 flex items-center gap-3 rounded-2xl bg-muted p-2 pr-1">
          {attachment.previewUrl ? (
            <img
              src={attachment.previewUrl}
              alt=""
              className="size-11 rounded-xl object-cover"
            />
          ) : (
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <FileText className="size-5" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {attachment.name}
            </span>
            <span className="block text-xs text-muted-foreground">
              {formatSize(attachment.size)}
            </span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => setAttachment(null)}
            aria-label="Убрать вложение"
          >
            <X />
          </Button>
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex items-end gap-1.5"
      >
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={onFile}
          tabIndex={-1}
          aria-hidden="true"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileRef.current?.click()}
          aria-label="Прикрепить файл"
          className="size-11 shrink-0 rounded-full text-muted-foreground"
        >
          <Paperclip className="size-5" />
        </Button>
        <label className="sr-only" htmlFor={`composer-${chat.id}`}>
          {placeholder}
        </label>
        <textarea
          id={`composer-${chat.id}`}
          ref={textRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              submit()
            }
          }}
          placeholder={placeholder}
          className="scrollbar-thin max-h-[150px] min-h-11 flex-1 resize-none rounded-[1.4rem] bg-muted px-4 py-2.5 text-[15px] leading-6 outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!canSend}
          aria-label="Отправить"
          className="size-11 shrink-0 rounded-full shadow-md shadow-primary/30 transition-transform active:scale-95 motion-reduce:transition-none"
        >
          <SendHorizontal className="size-5" />
        </Button>
      </form>
    </div>
  )
}
