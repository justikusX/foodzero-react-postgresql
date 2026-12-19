import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error('Не задана переменная DATABASE_URL. Скопируйте .env.example в .env и укажите строку подключения к PostgreSQL.');
  process.exit(1);
}

// Таблицы сайта живут в своей схеме foodzero, а не в общей public.
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  options: '-c search_path=foodzero',
});

export const query = (text, params) => pool.query(text, params);

// Выполнить несколько запросов в одной транзакции.
export async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const sqlFile = (name) => readFile(new URL(`./${name}`, import.meta.url), 'utf8');

// Создать таблицы (если их ещё нет) и заполнить меню начальными данными.
export async function initDatabase() {
  const [schema, seed] = await Promise.all([sqlFile('schema.sql'), sqlFile('seed.sql')]);
  await transaction(async (client) => {
    await client.query(schema);
    await client.query(seed);
  });
}

// Понятное объяснение частых ошибок подключения (сообщения PostgreSQL на русской Windows
// приходят в другой кодировке и выглядят как «кракозябры», поэтому ориентируемся на код ошибки).
export function explainDbError(err) {
  let user = 'foodzero';
  let database = 'foodzero';
  try {
    const url = new URL(process.env.DATABASE_URL);
    user = decodeURIComponent(url.username) || user;
    database = decodeURIComponent(url.pathname.slice(1)) || database;
  } catch {
    // некорректный DATABASE_URL — оставим значения по умолчанию
  }

  const createHint = [
    'Создайте пользователя и базу (пароль postgres — тот, что задавали при установке PostgreSQL):',
    '  psql -U postgres -c "CREATE USER foodzero WITH PASSWORD \'foodzero\';"',
    '  psql -U postgres -c "CREATE DATABASE foodzero OWNER foodzero;"',
    'Если команда psql не найдена (Windows), укажите полный путь, например:',
    '  & "C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe" -U postgres -c "..."',
    'Или впишите в .env своего пользователя: DATABASE_URL=postgres://postgres:ВАШ_ПАРОЛЬ@localhost:5432/postgres',
  ];

  switch (err.code) {
    case '28P01':
    case '28000':
      return [`PostgreSQL отклонил вход пользователя "${user}": такого пользователя нет или пароль неверный.`, ...createHint];
    case '3D000':
      return [`В PostgreSQL нет базы данных "${database}".`, ...createHint];
    case '42501':
      return [
        `У пользователя "${user}" нет прав создавать таблицы в базе "${database}".`,
        `Сделайте его владельцем базы: psql -U postgres -c "ALTER DATABASE ${database} OWNER TO ${user};"`,
      ];
    case 'ECONNREFUSED':
      return [
        'PostgreSQL не отвечает: сервер базы не запущен или слушает другой порт.',
        'Запустите базу (docker compose up -d или службу postgresql-x64-NN в «Службах» Windows) и проверьте порт в DATABASE_URL.',
      ];
    case 'ENOTFOUND':
      return ['Не найден хост базы данных из DATABASE_URL. Для локальной базы используйте localhost.'];
    default:
      return [`Ошибка: ${err.message}`, 'Проверьте, что база запущена и DATABASE_URL в .env указан верно.'];
  }
}
