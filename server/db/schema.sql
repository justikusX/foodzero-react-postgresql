-- Схема базы данных FoodZero (PostgreSQL).
-- Скрипт идемпотентный: его можно запускать повторно, существующие данные не теряются.
-- Все таблицы лежат в отдельной схеме foodzero (search_path задаётся в server/db/index.js),
-- поэтому не конфликтуют с одноимёнными таблицами других проектов в той же базе.

CREATE SCHEMA IF NOT EXISTS foodzero;

CREATE TABLE IF NOT EXISTS categories (
  id         SERIAL PRIMARY KEY,
  name       TEXT    NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS menu_items (
  id          SERIAL PRIMARY KEY,
  category_id INTEGER       NOT NULL REFERENCES categories (id) ON DELETE CASCADE,
  name        TEXT          NOT NULL UNIQUE,
  description TEXT          NOT NULL DEFAULT '',
  price       NUMERIC(8, 2) NOT NULL CHECK (price >= 0),
  image_url   TEXT          NOT NULL DEFAULT '',
  featured    BOOLEAN       NOT NULL DEFAULT FALSE,
  sort_order  INTEGER       NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS menu_items_category_idx ON menu_items (category_id);

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         TEXT        NOT NULL UNIQUE CHECK (email = lower(email)),
  name          TEXT        NOT NULL,
  password_hash TEXT        NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Сессии: в cookie лежит случайный токен, в базе — только его SHA-256.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS reservations (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER     REFERENCES users (id) ON DELETE SET NULL,
  name        TEXT        NOT NULL,
  email       TEXT        NOT NULL,
  phone       TEXT        NOT NULL,
  guests      INTEGER     NOT NULL CHECK (guests BETWEEN 1 AND 20),
  reserved_at TIMESTAMPTZ NOT NULL,
  comment     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reservations_user_idx ON reservations (user_id, reserved_at DESC);
