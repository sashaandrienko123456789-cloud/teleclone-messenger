import * as React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowRight, AtSign, Moon, Sun } from 'lucide-react'

import { LogoMark, Wordmark } from '@/components/messenger/logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useMessenger } from '@/lib/messenger-store'

export const Route = createFileRoute('/')({
  component: LoginPage,
})

const HANDLE_RE = /^[a-zA-Z][a-zA-Z0-9_]{2,31}$/

function LoginPage() {
  const { ready, session, login, theme, toggleTheme } = useMessenger()
  const navigate = useNavigate()
  const [name, setName] = React.useState('')
  const [handle, setHandle] = React.useState('')
  const [touched, setTouched] = React.useState(false)

  React.useEffect(() => {
    if (ready && session) void navigate({ to: '/chats', replace: true })
  }, [ready, session, navigate])

  const cleanHandle = handle.trim().replace(/^@/, '')
  const nameError =
    name.trim().length < 2 ? 'Введите имя — минимум 2 символа' : null
  const handleError = !HANDLE_RE.test(cleanHandle)
    ? 'Никнейм: 3–32 символа, латиница, цифры и «_», начинается с буквы'
    : null

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (nameError || handleError) return
    login({ name: name.trim(), handle: cleanHandle.toLowerCase() })
    void navigate({ to: '/chats' })
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 chat-wallpaper opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl"
      />

      <header className="relative z-10 flex items-center justify-between px-5 pt-5">
        <Wordmark className="text-lg" />
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          className="rounded-full"
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </Button>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center">
            <LogoMark className="mb-6 size-20 rounded-[1.75rem]" />
            <h1 className="font-display text-4xl font-bold tracking-tight">
              TeleClone
            </h1>
            <p className="mt-3 max-w-xs text-balance text-muted-foreground">
              Быстрый мобильный мессенджер. Введите имя и никнейм для входа.
            </p>
          </div>

          <form
            onSubmit={onSubmit}
            noValidate
            className="space-y-4 rounded-3xl border bg-card/90 p-5 shadow-xl shadow-primary/5 backdrop-blur"
          >
            <div className="space-y-2">
              <Label htmlFor="name">Имя</Label>
              <Input
                id="name"
                autoComplete="name"
                placeholder="Например, Александр"
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={touched && !!nameError}
                aria-describedby={touched && nameError ? 'name-error' : undefined}
                className="h-12 rounded-xl text-base"
              />
              {touched && nameError ? (
                <p id="name-error" className="text-sm text-destructive">
                  {nameError}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="handle">Никнейм</Label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="handle"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="nickname"
                  value={handle}
                  maxLength={33}
                  onChange={(e) => setHandle(e.target.value)}
                  aria-invalid={touched && !!handleError}
                  aria-describedby={
                    touched && handleError ? 'handle-error' : 'handle-hint'
                  }
                  className="h-12 rounded-xl pl-9 text-base"
                />
              </div>
              {touched && handleError ? (
                <p id="handle-error" className="text-sm text-destructive">
                  {handleError}
                </p>
              ) : (
                <p id="handle-hint" className="text-xs text-muted-foreground">
                  По никнейму вас смогут найти друзья
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-xl text-base font-semibold"
            >
              Продолжить
              <ArrowRight />
            </Button>
          </form>

          <ul className="mt-8 grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <li className="rounded-2xl bg-card/70 px-2 py-3 backdrop-blur">
              <span className="block text-lg">⚡️</span>
              Мгновенно
            </li>
            <li className="rounded-2xl bg-card/70 px-2 py-3 backdrop-blur">
              <span className="block text-lg">☁️</span>
              Облако
            </li>
            <li className="rounded-2xl bg-card/70 px-2 py-3 backdrop-blur">
              <span className="block text-lg">📣</span>
              Каналы
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}
