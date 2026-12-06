/**
 * Stubbed messenger data for the first product milestone.
 *
 * Everything the UI shows (contacts, chats, messages, auto-replies) comes from
 * this module. A later milestone replaces it with the real database + API
 * (see PLAN.md) — keep the exported types stable so screens don't change.
 */

export type ChatKind = 'saved' | 'personal' | 'group' | 'channel'

export interface Attachment {
  name: string
  size: number
  mime: string
  /** Object URL for previews of locally attached images (session only). */
  previewUrl?: string
}

export interface Message {
  id: string
  chatId: string
  /** `me` for the signed-in user, otherwise a contact id. */
  authorId: string
  text: string
  sentAt: number
  attachment?: Attachment
  status?: 'sent' | 'read'
  views?: number
}

export interface Contact {
  id: string
  name: string
  handle: string
  hue: number
  online?: boolean
  lastSeen?: string
  bio?: string
}

export interface Chat {
  id: string
  kind: ChatKind
  title: string
  handle?: string
  description?: string
  hue: number
  /** For personal chats: the other participant. */
  contactId?: string
  members?: number
  pinned?: boolean
  muted?: boolean
  unread: number
  /** For channels: whether the current user can post. */
  isOwner?: boolean
}

export const ME = 'me'

export const contacts: Contact[] = [
  {
    id: 'anna',
    name: 'Анна Смирнова',
    handle: 'anna_sm',
    hue: 340,
    online: true,
    bio: 'Продуктовый дизайнер. Люблю горы и плёночные фото.',
  },
  {
    id: 'dmitry',
    name: 'Дмитрий Козлов',
    handle: 'dkozlov',
    hue: 200,
    lastSeen: 'был(а) 12 минут назад',
    bio: 'Backend, Go, кофе.',
  },
  {
    id: 'mom',
    name: 'Мама',
    handle: 'mama_lena',
    hue: 25,
    lastSeen: 'был(а) недавно',
  },
  {
    id: 'oleg',
    name: 'Олег Ветров',
    handle: 'oleg_v',
    hue: 150,
    online: true,
    bio: 'Капитан велоклуба «Северный ветер».',
  },
  {
    id: 'katya',
    name: 'Катя Лебедева',
    handle: 'katya_l',
    hue: 290,
    lastSeen: 'был(а) вчера',
  },
  {
    id: 'ivan',
    name: 'Иван Петров',
    handle: 'ivanpetrov',
    hue: 60,
    lastSeen: 'был(а) 3 часа назад',
  },
]

export const autoReplies: Record<string, string[]> = {
  anna: [
    'Ага, отлично! 🙌',
    'Сейчас гляну и отвечу',
    'Давай так и сделаем',
    'Ха-ха, это точно 😄',
  ],
  dmitry: [
    'Принял, посмотрю после созвона',
    'Ок. Залью фикс к вечеру',
    'Логи пришлёшь?',
  ],
  mom: ['Хорошо, родной ❤️', 'Позвони, как будет минутка', 'Ты поел(а)?'],
  oleg: ['В субботу в 9:00 у парка, не опаздывай 🚴', 'Огонь!', 'Записал'],
  katya: ['Ой, только увидела! Да, конечно', 'Спасибо!'],
  ivan: ['👍', 'Договорились'],
  group: ['+1', 'Согласен', 'Кто за — ставьте 👍', 'Я тоже буду'],
}

interface FixtureMessage {
  authorId: string
  text: string
  /** Minutes before "now". */
  ago: number
  attachment?: Attachment
  views?: number
}

const chatSeeds: Array<Chat & { messages: FixtureMessage[] }> = [
  {
    id: 'saved',
    kind: 'saved',
    title: 'Избранное',
    description: 'облачное хранилище',
    hue: 277,
    pinned: true,
    unread: 0,
    messages: [
      {
        authorId: ME,
        text: 'Сюда можно пересылать сообщения, сохранять файлы и заметки — они доступны на всех устройствах.',
        ago: 60 * 26,
      },
      {
        authorId: ME,
        text: 'Скан паспорта на всякий случай',
        ago: 60 * 25,
        attachment: {
          name: 'Паспорт_скан.pdf',
          size: 1_840_000,
          mime: 'application/pdf',
        },
      },
      {
        authorId: ME,
        text: 'Список покупок: молоко, хлеб, кофе в зёрнах, батарейки AA',
        ago: 180,
      },
      {
        authorId: ME,
        text: 'Wi‑Fi на даче: SeverDacha_5G',
        ago: 42,
      },
    ],
  },
  {
    id: 'anna',
    kind: 'personal',
    title: 'Анна Смирнова',
    contactId: 'anna',
    hue: 340,
    pinned: true,
    unread: 2,
    messages: [
      { authorId: 'anna', text: 'Привет! Ты завтра в офисе?', ago: 95 },
      {
        authorId: ME,
        text: 'Привет! Да, буду с 11. Что-то срочное?',
        ago: 90,
      },
      {
        authorId: 'anna',
        text: 'Хочу показать новые макеты экрана чатов, кажется получилось очень круто',
        ago: 88,
      },
      { authorId: ME, text: 'Ого, жду! Захвачу кофе ☕️', ago: 80 },
      {
        authorId: 'anna',
        text: 'Скинула превью, глянь до встречи',
        ago: 6,
        attachment: {
          name: 'chats_v3_preview.fig',
          size: 12_400_000,
          mime: 'application/octet-stream',
        },
      },
      { authorId: 'anna', text: 'И не забудь овсяное молоко 😉', ago: 5 },
    ],
  },
  {
    id: 'team',
    kind: 'group',
    title: 'Команда TeleClone',
    hue: 255,
    members: 8,
    unread: 5,
    messages: [
      {
        authorId: 'dmitry',
        text: 'Релиз 1.4 собран, ушёл на ревью в сторы',
        ago: 240,
      },
      { authorId: 'katya', text: 'Ура! 🎉 Changelog обновила', ago: 230 },
      { authorId: ME, text: 'Отличная работа, команда!', ago: 220 },
      {
        authorId: 'ivan',
        text: 'Ребят, ретро переносим на четверг, 16:00',
        ago: 40,
      },
      { authorId: 'anna', text: 'Ок 👍', ago: 38 },
      {
        authorId: 'dmitry',
        text: 'Кто-нибудь видел падение пушей на Android 15? Пара жалоб в саппорте',
        ago: 14,
      },
      { authorId: 'katya', text: 'Да, скинула логи в трекер', ago: 12 },
    ],
  },
  {
    id: 'news',
    kind: 'channel',
    title: 'Новости TeleClone',
    handle: 'teleclone_news',
    description: 'Официальный канал: обновления и советы',
    hue: 277,
    members: 48_210,
    unread: 1,
    muted: false,
    messages: [
      {
        authorId: 'channel',
        text: '⚡️ TeleClone 1.3: чаты открываются в 2 раза быстрее, а поиск теперь ищет и по сообщениям.',
        ago: 60 * 50,
        views: 31_400,
      },
      {
        authorId: 'channel',
        text: 'Совет дня: закрепляйте важные чаты, чтобы они всегда были наверху списка ★',
        ago: 60 * 20,
        views: 27_900,
      },
      {
        authorId: 'channel',
        text: '🌓 Тёмная тема теперь переключается одной кнопкой в шапке. Глазам спасибо!',
        ago: 55,
        views: 12_050,
      },
    ],
  },
  {
    id: 'dmitry',
    kind: 'personal',
    title: 'Дмитрий Козлов',
    contactId: 'dmitry',
    hue: 200,
    unread: 0,
    messages: [
      { authorId: 'dmitry', text: 'Глянь PR по кэшу, плиз', ago: 300 },
      { authorId: ME, text: 'Посмотрел, оставил пару комментов', ago: 280 },
      { authorId: 'dmitry', text: 'Спасибо! Поправил', ago: 270 },
      { authorId: ME, text: 'Апрувнул ✅', ago: 265 },
    ],
  },
  {
    id: 'bike',
    kind: 'group',
    title: 'Велоклуб «Северный ветер»',
    hue: 150,
    members: 124,
    muted: true,
    unread: 23,
    messages: [
      {
        authorId: 'oleg',
        text: 'Маршрут на субботу: 62 км, набор 480 м. Старт у парка в 9:00',
        ago: 60 * 6,
      },
      { authorId: 'ivan', text: 'Я в деле 🚴', ago: 60 * 5 },
      {
        authorId: 'katya',
        text: 'А можно короткую версию для новичков?',
        ago: 60 * 4,
      },
      {
        authorId: 'oleg',
        text: 'Конечно, сделаем петлю на 30 км, с кофе-стопом',
        ago: 60 * 3,
      },
    ],
  },
  {
    id: 'mom',
    kind: 'personal',
    title: 'Мама',
    contactId: 'mom',
    hue: 25,
    unread: 0,
    messages: [
      { authorId: 'mom', text: 'Как доехал(а)?', ago: 60 * 28 },
      { authorId: ME, text: 'Всё хорошо, уже дома! Целую', ago: 60 * 27 },
      { authorId: 'mom', text: 'Слава богу ❤️ В выходные приезжай на пироги', ago: 60 * 27 - 3 },
    ],
  },
  {
    id: 'coffee',
    kind: 'channel',
    title: 'Кофе и код',
    handle: 'coffee_code',
    description: 'Про разработку, архитектуру и хороший кофе',
    hue: 30,
    members: 9_870,
    unread: 0,
    messages: [
      {
        authorId: 'channel',
        text: 'Почему оптимистичный UI — лучший друг мессенджера: сообщение появляется мгновенно, а сервер догоняет.',
        ago: 60 * 30,
        views: 4_210,
      },
      {
        authorId: 'channel',
        text: 'Рецепт недели: воронка V60, 15 г зерна, 250 мл воды 93°C, 3 минуты. Чистая кислотность и никакой горечи.',
        ago: 60 * 9,
        views: 3_380,
      },
    ],
  },
  {
    id: 'flat',
    kind: 'group',
    title: 'Квартира 42 🏠',
    hue: 100,
    members: 3,
    unread: 0,
    messages: [
      { authorId: 'ivan', text: 'Кто последний брал пылесос?', ago: 60 * 47 },
      { authorId: ME, text: 'Я, он в коридоре', ago: 60 * 46 },
      { authorId: 'katya', text: 'Счёт за интернет оплатила', ago: 60 * 30 },
    ],
  },
  {
    id: 'mynotes',
    kind: 'channel',
    title: 'Мои заметки',
    handle: 'my_notes_channel',
    description: 'Мой личный канал',
    hue: 320,
    members: 12,
    isOwner: true,
    unread: 0,
    messages: [
      {
        authorId: ME,
        text: 'Первый пост в моём канале! Здесь будут фото из поездок и короткие мысли.',
        ago: 60 * 72,
        views: 11,
      },
    ],
  },
]

let idCounter = 0
export function makeId(prefix = 'm') {
  idCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`
}

/** Builds the initial chats and messages relative to the given time. */
export function buildFixtures(now: number) {
  const chats: Chat[] = chatSeeds.map((seed) => {
    const chat: Chat & { messages?: FixtureMessage[] } = { ...seed }
    delete chat.messages
    return chat
  })
  const messages: Record<string, Message[]> = {}
  for (const seed of chatSeeds) {
    messages[seed.id] = seed.messages.map((m, i) => ({
      id: `${seed.id}_${i}`,
      chatId: seed.id,
      authorId: m.authorId,
      text: m.text,
      sentAt: now - m.ago * 60_000,
      attachment: m.attachment,
      views: m.views,
      status: m.authorId === ME ? 'read' : undefined,
    }))
  }
  return { chats, messages }
}

export function findContact(id: string | undefined) {
  return contacts.find((c) => c.id === id)
}
