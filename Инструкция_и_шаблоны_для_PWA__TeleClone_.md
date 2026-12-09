# Превращение веб-версии TeleClone в PWA (Progressive Web App)

Чтобы ваш сайт устанавливался на экран смартфона (Android и iOS) как полноценное приложение без адресной строки браузера и без публикации в App Store / Google Play, добавьте в корень вашего проекта следующие файлы.

---

## Шаг 1. Подготовьте иконки приложения

Создайте две квадратные PNG-иконки (например, с вашим логотипом котёнка) и поместите их в корневую папку сайта (рядом с `index.html`):
* `icon-192.png` — размер **192×192 px**
* `icon-512.png` — размер **512×512 px**

---

## Шаг 2. Создайте файл `manifest.json`

Создайте в корне сайта файл с именем **`manifest.json`** и скопируйте в него этот код:

```json
{
  "name": "TeleClone",
  "short_name": "TeleClone",
  "description": "Веб-мессенджер TeleClone",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0e1621",
  "theme_color": "#17212b",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

---

## Шаг 3. Создайте файл `sw.js` (Service Worker)

Создайте в корне сайта файл с именем **`sw.js`** и вставьте следующий код:

```javascript
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
```

---

## Шаг 4. Обновите `index.html`

1. Добавьте эти строки внутрь тега `<head>` вашего основного файла `index.html`:

```html
<!-- Настройки PWA -->
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#17212b">

<!-- Настройки для iOS (Safari) -->
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="TeleClone">
<link rel="apple-touch-icon" href="/icon-192.png">
```

2. Добавьте этот скрипт перед закрывающим тегом `</body>` в `index.html`:

```html
<script>
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => console.log('Service Worker зарегистрирован:', reg.scope))
        .catch((err) => console.error('Ошибка регистрации Service Worker:', err));
    });
  }
</script>
```

---

## Шаг 5. Загрузка и проверка

1. Загрузите обновлённые файлы (`index.html`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`) на ваш хостинг (Netlify, Vercel, GitHub Pages или любой другой с поддержкой **HTTPS**).
2. **Установка на iPhone:** Откройте сайт в **Safari** → нажмите **«Поделиться»** → **«На экран „Домой“»**.
3. **Установка на Android:** Откройте сайт в **Chrome** → меню (три точки) → **«Установить приложение»**.