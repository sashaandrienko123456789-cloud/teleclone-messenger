# AGENTS.md

This document describes the project for developers and AI agents working on this codebase.

## Project Overview

**TeleClone** — a fast, mobile-first messenger (Russian UI). Users sign in with a name + @nickname, then use personal chats, groups, channels and «Избранное» (Saved Messages as cloud storage).

**Status:** Milestone 1 (product surface) is complete. All data is stubbed. **Continue from [PLAN.md](PLAN.md)** — the next milestone is the data model and accounts on Netlify Database.

### Tech Stack

| Layer         | Technology                                          |
| ------------- | --------------------------------------------------- |
| Framework     | TanStack Start                                      |
| Frontend      | React 19, TanStack Router                           |
| Build         | Vite 8                                              |
| Styling       | Tailwind CSS 4, theme variables in `src/styles.css` |
| UI Components | shadcn/ui (Radix UI + Tailwind)                     |
| Toasts        | sonner                                              |
| Icons         | lucide-react                                        |
| Language      | TypeScript 6.0 (strict mode)                        |
| Deployment    | Netlify, via `@netlify/vite-plugin-tanstack-start`  |

## Directory Structure

```
src/
├── components/
│   ├── messenger/
│   │   ├── avatar.tsx           # Gradient initials avatar (bookmark icon for Saved), online dot
│   │   ├── chat-list.tsx        # Sidebar: header (theme/search/logout), folders, rows, message search, ✎ FAB, logout dialog
│   │   ├── chat-view.tsx        # Chat screen: header + menu, bubbles, selection/delete, confirm dialogs, typing
│   │   ├── composer.tsx         # Input, 📎 attachments (object-URL previews), ➤ send; read-only bar for channels you don't own
│   │   ├── logo.tsx             # LogoMark + Wordmark
│   │   └── new-chat-dialog.tsx  # Personal (contacts) / group / channel creation
│   ├── error-pages.tsx
│   └── ui/                      # shadcn/ui primitives
├── lib/
│   ├── fixtures.ts              # ALL stub data + shared types (Chat, Message, Contact, Attachment)
│   ├── messenger-store.tsx      # MessengerProvider + useMessenger(): session, theme, chats, messages, actions
│   ├── format.ts                # ru-RU time/date/size/count formatting, plurals, initials
│   └── utils.ts
├── routes/
│   ├── __root.tsx               # HTML shell (lang=ru), fonts, pre-paint theme script, MessengerProvider
│   ├── index.tsx                # Sign-in (name + nickname); redirects to /chats when signed in
│   ├── chats.tsx                # Auth-guarded two-pane layout (list | Outlet); single pane on mobile
│   ├── chats.index.tsx          # "No chat selected" placeholder (desktop)
│   └── chats.$chatId.tsx        # Chat route; `?m=<messageId>` scrolls to & flashes a search hit
└── styles.css                   # Theme tokens (violet primary, lime "spark"), bubble/wallpaper tokens, animations
```

## Messenger architecture & decisions

- **Single state module.** Screens only talk to `useMessenger()`. Its actions (`sendMessage`, `deleteMessages`, `clearChat`, `deleteChat`, `togglePin`, `toggleMute`, `markRead`, `createChat`, `login`, `logout`) are the seam for milestone 2+: swap their bodies for server-function/API calls; keep signatures stable.
- **Stubs live only in `src/lib/fixtures.ts`.** `buildFixtures(now)` builds data relative to the client clock. Auto-replies and the typing indicator in personal chats/groups are simulated in `sendMessage` — remove when real delivery exists.
- **Client-only rendering of app data.** The provider loads fixtures and the localStorage session in `useEffect` and sets `ready`; `/chats` renders a skeleton until then, so there are no hydration mismatches from `Date.now()`.
- **Session & theme** are stored in localStorage (`teleclone:session`, `teleclone:theme`). The theme is applied before paint by an inline script in `__root.tsx`. Session moves to a server cookie in milestone 2.
- **Channels:** posts render as left-aligned cards with view counts. Only `isOwner` channels show a composer; others show a mute/unmute bar.
- **Saved («Избранное»)** is a `kind: 'saved'` chat: no ticks, no auto-replies, a 🗑 "clear" button in the header.
- **Selection:** long-press (touch), right-click, or the ⋮ menu enters selection mode; the header becomes "Выбрано: N" + delete.
- UI copy is Russian; keep new strings in Russian and use `plural()` from `format.ts` for counts.

## Key Concepts

### File-Based Routing

Route files in `src/routes/` define pages and endpoints:

- `__root.tsx` wraps every page.
- `index.tsx` is `/`.
- `about.tsx` would be `/about`.
- `api.*.ts` files are server API endpoints. See the `tanstack-start-api-routes` skill.

### Theme Variables

Colors and corner radius are CSS variables in `src/styles.css` (`--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--radius`, and more), with a second set under `.dark`. Tailwind exposes them as classes such as `bg-primary`, `text-muted-foreground`, and `border-border`.

Set these variables for the product before you build any page. In components, use the variable classes instead of raw colors like `bg-white` or `text-gray-600`, so the whole site changes when a variable changes.

### UI Components

Ready-made components are in `src/components/ui/`. Use them before writing your own, and restyle them through the theme variables or their variants. Add more with `npx shadcn add <name>`. Show a toast by calling `toast()` from `sonner`; the container is already mounted in `__root.tsx`. `TooltipProvider` is mounted there too, so `Tooltip` works anywhere without its own provider.

| Need               | Components                                                         |
| ------------------ | ------------------------------------------------------------------ |
| Actions and status | Button, Badge, Progress, Skeleton, Alert, Sonner                   |
| Forms              | Input, Textarea, Label, Checkbox, RadioGroup, Switch, Select, Form |
| Overlays and menus | Dialog, Sheet, Popover, DropdownMenu, Tooltip                      |
| Content and layout | Card, Tabs, Accordion, Separator, Table                            |

Use `Form` with React Hook Form and the Zod resolver. Start from `src/examples/validated-form.tsx`; it isn't mounted or connected to a backend. Its required `onSubmit` callback must reject on failure. See [the form pattern](docs/forms.md) for HTTP submission and error handling.

Use Sheet for a mobile menu and DropdownMenu for short action lists. Give Dialog and Sheet an accessible title and description. Pair Checkbox, RadioGroup, Switch, and inputs with visible labels. Reserve tables for tabular data and wrap them in their provided scroll container.

### Design Choices

TeleClone uses Manrope (body) and Unbounded (`font-display`, headings), loaded from Google Fonts in `__root.tsx`, a violet primary and a lime `spark` accent. Messenger-specific tokens: `--bubble-out`, `--bubble-in`, `--wallpaper`, `--wallpaper-dot` (see `.chat-wallpaper`).

- Set `--font-body` and `--font-heading` in `src/styles.css`. Use `font-display` for headings when the product needs a separate heading font.
- Use `max-w-content` for a page container and `max-w-reading` for long text. Keep consistent horizontal padding, such as `px-4 sm:px-6`, and a small repeated spacing scale, such as `gap-4`, `gap-6`, and `py-12`.
- Keep one main heading per page and a clear heading order. Use muted text for supporting copy, not essential low-contrast labels.
- Preserve focus rings. Give icon-only buttons an accessible name. Ensure actions work with a keyboard and on narrow screens.
- Use short color/opacity transitions. Add `motion-reduce:transition-none` or `motion-reduce:animate-none` when adding motion; don't make essential content depend on animation.
- Provide loading, empty, error, and success states for each data-driven screen. Skeletons should follow the shape of the content they replace.

### Routing and Server Data

Router types are registered in `src/router.tsx`, so use typed `Link` destinations and route parameters. The root route supplies the themed 404 page; the router's default error component supplies the safe retry/home page, including child-route SSR failures. Use `throw notFound()` for absent records; keep unexpected failures on the error path. See [routing conventions](src/routes/README.md).

Start with route loaders and server functions for server data. Validate server-function input with `.validator(...)`, keep secrets on the server, and handle HTTP failures before returning data. See [the data-fetching pattern](docs/data-fetching.md). Add TanStack Query only when client-side caching, mutations, or background refresh are needed.

### Browser Storage

Pages are rendered on the server first, where `window` and `localStorage` don't exist. Read `localStorage` inside `useEffect`, not during render or in a `useState` initializer, or the first render will differ from the server HTML and React will log a hydration error.

## Configuration Files

| File             | Purpose                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `vite.config.ts` | Vite path aliases and Tailwind, Netlify, TanStack Start, React plugins                           |
| `tsconfig.json`  | Strict TypeScript, with the `@/*` alias for `src/*`                                              |
| `netlify.toml`   | Builds with `vite build`, publishes `dist/client`, dev server on port 8888 proxying Vite on 3000 |

## Development Commands

Use Node 22.13+ on the Node 22 line, Node 24, or Node 26+. The installed lint and test tools set this minimum alongside the framework.

```bash
npm run dev        # Start the Vite dev server on port 3000
npm run build      # Production build
npm run typecheck  # Type-check with tsc; the build doesn't
npm run lint       # Check TypeScript and React Hooks rules
npm run format:check # Check formatting
npm run format     # Format project files
npm test           # Run local form, control, and error page tests
npm run preview    # Preview the production build
```

## Conventions

- Components: PascalCase. Utilities and hooks: camelCase. Route files: kebab-case.
- Import from `src` with the `@/` alias.
- TypeScript fails on unused locals and parameters, so remove what you don't use.
- Use React hooks for state.
- Run the dev server or build once to generate route types before type-checking a fresh copy.
- Run build, typecheck, lint, format:check, and tests before reporting completion. Verify changed user flows locally; a passing build doesn't prove an interaction works.

## Application Name

`siteName` and `siteDescription` in `src/routes/__root.tsx` hold the TeleClone title and description used for the page title and link previews.
