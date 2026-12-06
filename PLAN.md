# TeleClone — product roadmap

TeleClone is a fast, mobile-first messenger: sign in with a name and nickname, then chat one-on-one, in groups and in channels, with **Избранное** (Saved Messages) acting as personal cloud storage.

The product is delivered in small, self-contained milestones. Each one leaves the app working and deployable.

## ✅ Milestone 1 — Product surface (done)

- Sign-in screen (name + @nickname, validation, light/dark theme).
- Chat list: header with theme toggle 🌓, search 🔍 (chats + message text), sign-out 🚪; folders **Все / Личные / Группы / Каналы** with unread counters; pinned chats; muted chats; typing previews; compose button ✎.
- New chat dialog: start a personal chat from contacts, create a group or a channel.
- Chat screen: date separators, grouped bubbles, group author names and avatars, channel posts with view counts, read receipts, typing indicator, auto-replies from the other side.
- Composer: multi-line input, Enter to send ➤, file/photo attachments 📎 with preview.
- Message selection (long-press / right-click / menu) and deletion 🗑; clear history; pin, mute, leave/delete chat.
- **Избранное** — cloud storage chat for notes and files.
- All data is stubbed in `src/lib/fixtures.ts` and held in memory by `src/lib/messenger-store.tsx`.

## Milestone 2 — Accounts & data model

- Netlify Database (Postgres + Drizzle) schema: `users`, `chats`, `chat_members` (role, pinned, muted, last_read_message_id), `messages`, `attachments`.
- Nickname-based sign-in: unique `handle`, signed session cookie, `/api/session` (create, read, destroy).
- Replace localStorage session with the server session; keep the `useMessenger()` API shape.

## Milestone 3 — Real messaging API

- Server routes: list chats (with last message + unread count), fetch messages (cursor pagination), send, delete (for me / for everyone), clear history, pin, mute, leave.
- Optimistic sending with retry and failure states in the UI.
- Find people by @nickname; start personal chats with real users (replaces stub contacts and auto-replies).

## Milestone 4 — Live updates

- Near-real-time delivery (polling with `since` cursor first, then streaming/WebSocket).
- Live typing indicators, online / last-seen presence, read receipts.

## Milestone 5 — Groups & channels

- Group creation with member picker, invite by nickname, admin roles, rename / description.
- Channels: public @handle, subscribe / unsubscribe, owner-only posting, view counters.

## Milestone 6 — Files & cloud storage

- Upload attachments to Netlify Blobs; serve images through the Netlify Image CDN with thumbnails.
- Избранное as a full cloud drive: forward messages to Saved, filter by files / links / notes.

## Milestone 7 — Polish

- Message reply, edit, forward and reactions.
- Global search on the server.
- PWA install, offline cache of recent chats, push notifications.
