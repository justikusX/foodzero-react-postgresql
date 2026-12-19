# FoodZero

Сайт ресторана: **React** (Vite, React Router) + сервер **Express** + база данных **PostgreSQL**.

## Запуск на любом компьютере

1. Установите Node.js LTS (версия 22.9 или новее): https://nodejs.org (или `winget install OpenJS.NodeJS.LTS`).
2. Скачайте проект:

```powershell
git clone https://github.com/justikusX/foodzero-react-postgresql.git
cd foodzero-react-postgresql
npm install
```

3. Запустите PostgreSQL — любым из двух способов.

   **Через Docker** (проще всего): установите Docker Desktop и выполните

   ```powershell
   docker compose up -d
   ```

   **Без Docker**: установите PostgreSQL (https://www.postgresql.org/download/ или `winget install PostgreSQL.PostgreSQL.16`), затем создайте пользователя и базу:

   ```powershell
   psql -U postgres -c "CREATE USER foodzero WITH PASSWORD 'foodzero';"
   psql -U postgres -c "CREATE DATABASE foodzero OWNER foodzero;"
   ```

   Пароль пользователя `postgres` — тот, что вы задали при установке PostgreSQL.
   Если PowerShell пишет, что `psql` не найден, укажите полный путь (номер версии может отличаться):

   ```powershell
   & "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE USER foodzero WITH PASSWORD 'foodzero';"
   & "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE foodzero OWNER foodzero;"
   ```

   Можно и не создавать отдельного пользователя: впишите в `.env` пользователя `postgres`
   и его пароль — `DATABASE_URL=postgres://postgres:ВАШ_ПАРОЛЬ@localhost:5432/postgres`.

4. Создайте файл настроек `.env` из примера:

```powershell
copy .env.example .env      # Windows
# cp .env.example .env      # macOS / Linux
```

   Если база у вас с другим логином, паролем или портом — поправьте `DATABASE_URL` в `.env`.

5. Запустите сайт и сервер одной командой:

```powershell
npm run dev
```

В VS Code: откройте папку проекта и нажмите Ctrl+Shift+B.

Сайт откроется на http://localhost:3000, API работает на http://localhost:3001/api
(Vite перенаправляет запросы `/api` на сервер). При первом запуске сервер сам создаёт
таблицы и заполняет меню.

## Продакшен

```powershell
npm run build   # собрать сайт в dist/
npm start       # сервер отдаёт и сайт, и API на порту PORT (по умолчанию 3001)
```

Для HTTPS-хостинга задайте `NODE_ENV=production` — тогда cookie сессии будет `Secure`.

## Команды

| Команда           | Что делает                                                   |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | сайт (Vite, :3000) + API (Express, :3001) с автоперезапуском |
| `npm run db:init` | создать таблицы и заполнить меню вручную                     |
| `npm run build`   | собрать фронтенд в `dist/`                                   |
| `npm start`       | запустить сервер (API + собранный сайт)                      |

## Структура

```
server/
  index.js               сервер Express: /api + раздача dist/
  session.js             сессии (cookie + таблица sessions)
  routes/auth.js         регистрация, вход, выход, текущий пользователь
  routes/menu.js         меню и рекомендуемые блюда
  routes/reservations.js бронирования
  db/index.js            подключение к PostgreSQL (pg.Pool)
  db/schema.sql          схема базы данных
  db/seed.sql            начальные данные меню
src/
  main.js                точка входа
  App.js                 маршруты
  styles.css             стили
  lib/api.js             запросы к серверу
  lib/validation.js      проверки форм (общие для браузера и сервера)
  context/AuthContext.js вход / регистрация / выход
  components/            шапка, подвал, карточки
  pages/                 страницы: Home, Menu, About, Reservation, Login, Register, Profile
docker-compose.yml       PostgreSQL для разработки
.env.example             пример настроек
```

## База данных

| Таблица        | Содержимое                                          |
| -------------- | --------------------------------------------------- |
| `categories`   | категории меню                                      |
| `menu_items`   | блюда (цена, описание, картинка, «рекомендуем»)     |
| `users`        | пользователи; пароли хранятся как хеш bcrypt        |
| `sessions`     | активные сессии; в cookie — токен, в базе — его SHA-256 |
| `reservations` | бронирования (гостевые — без `user_id`)             |

Все таблицы находятся в схеме `foodzero`, поэтому можно использовать базу, где уже есть
таблицы других проектов (например, стандартную `postgres`) — они не пересекутся.

Чтобы изменить меню, отредактируйте таблицы `categories` / `menu_items` (например, через `psql`
или pgAdmin) — сайт сразу покажет изменения.

## API

| Метод и путь                | Описание                                   |
| --------------------------- | ------------------------------------------ |
| `GET /api/menu`             | меню, сгруппированное по категориям        |
| `GET /api/menu/featured`    | рекомендуемые блюда (`?limit=4`)           |
| `POST /api/auth/register`   | регистрация `{ name, email, password }`    |
| `POST /api/auth/login`      | вход `{ email, password }`                 |
| `POST /api/auth/logout`     | выход                                      |
| `GET /api/auth/me`          | текущий пользователь или `null`            |
| `GET /api/reservations`     | мои бронирования (нужен вход)              |
| `POST /api/reservations`    | забронировать столик                       |
