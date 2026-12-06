# TeleClone

**TeleClone** is a fast, mobile-first messenger. Sign in with a name and a @nickname, then use personal chats, groups and channels, plus **Избранное** (Saved Messages) as your personal cloud storage. The interface is in Russian and works in light and dark themes.

## What works today

- **Sign-in** (`/`): name + nickname with validation.
- **Chat list** (`/chats`): folders *Все / Личные / Группы / Каналы*, search across chats and messages, pinned and muted chats, unread badges, new chat ✎ (personal, group or channel), theme toggle, sign-out.
- **Chat** (`/chats/:chatId`): message bubbles with date separators, attachments 📎, send ➤, read receipts, typing indicator, message selection and deletion 🗑, clear history, pin / mute / leave.
- On desktop the list and the chat sit side by side; on phones they are separate screens.

Chats and messages currently come from sample data (`src/lib/fixtures.ts`) and live in memory for the session; the sign-in and theme are remembered in the browser. Real accounts, storage and live delivery are next — see [PLAN.md](PLAN.md).

## Tech stack

- [TanStack Start](https://tanstack.com/start) + React 19 + TanStack Router (file-based routes)
- Tailwind CSS 4 with theme variables, shadcn/ui (Radix) components, lucide icons, sonner toasts
- TypeScript, Vite
- Deployed on Netlify (`@netlify/vite-plugin-tanstack-start`)

## Run locally

```bash
pnpm install
pnpm dev          # Vite on http://localhost:3000
# or, with Netlify platform emulation:
netlify dev       # http://localhost:8888
```

Other scripts: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

## Roadmap

1. ✅ Product surface (this version)
2. Accounts & data model (Netlify Database)
3. Real messaging API
4. Live updates, presence, typing
5. Groups & channels administration
6. File uploads (Netlify Blobs) and cloud storage
7. Replies, reactions, PWA & notifications

Details in [PLAN.md](PLAN.md).
