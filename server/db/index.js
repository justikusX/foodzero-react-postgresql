import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Pool, Client } = pg;

// Если .env нет, подключаемся к локальному PostgreSQL пользователем postgres.
const DEFAULT_URL = 'postgres://postgres:postgres@localhost:5432/foodzero';

if (!process.env.DATABASE_URL) {
  console.warn(`DATABASE_URL не задан — используется ${DEFAULT_URL}. Чтобы указать свой пароль, скопируйте .env.example в .env.`);
}

export const DATABASE_URL = process.env.DATABASE_URL || DEFAULT_URL;

export const pool = new Pool({ connectionString: DATABASE_URL });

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

// Создать базу данных из DATABASE_URL, если её ещё нет.
// Для этого подключаемся к служебной базе postgres на том же сервере.
async function ensureDatabase() {
  const url = new URL(DATABASE_URL);
  const database = decodeURIComponent(url.pathname.slice(1)) || 'postgres';
  if (database === 'postgres') return;

  url.pathname = '/postgres';
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const found = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
    if (found.rowCount === 0) {
      await client.query(`CREATE DATABASE "${database.replaceAll('"', '""')}"`);
      console.log(`База данных "${database}" создана.`);
    }
  } finally {
    await client.end();
  }
}

// Создать базу, таблицы (если их ещё нет) и заполнить меню начальными данными.
export async function initDatabase() {
  await ensureDatabase();
  const [schema, seed] = await Promise.all([sqlFile('schema.sql'), sqlFile('seed.sql')]);
  await transaction(async (client) => {
    await client.query(schema);
    await client.query(seed);
  });
}

// Понятное объяснение частых ошибок подключения (сообщения PostgreSQL на русской Windows
// приходят в другой кодировке и выглядят как «кракозябры», поэтому ориентируемся на код ошибки).
export function explainDbError(err) {
  let user = 'postgres';
  let database = 'foodzero';
  try {
    const url = new URL(DATABASE_URL);
    user = decodeURIComponent(url.username) || user;
    database = decodeURIComponent(url.pathname.slice(1)) || database;
  } catch {
    // некорректный DATABASE_URL — оставим значения по умолчанию
  }

  const envHint = [
    'Проверьте DATABASE_URL в файле .env (скопируйте .env.example в .env, если его нет):',
    '  DATABASE_URL=postgres://postgres:ВАШ_ПАРОЛЬ@localhost:5432/foodzero',
    'Пароль — тот, что задавали для пользователя postgres при установке PostgreSQL.',
    'Базу и таблицы сервер создаст сам.',
  ];

  switch (err.code) {
    case '28P01':
    case '28000':
      return [`PostgreSQL отклонил вход пользователя "${user}": такого пользователя нет или пароль неверный.`, ...envHint];
    case '3D000':
      return [`В PostgreSQL нет базы данных "${database}", и создать её не получилось.`, ...envHint];
    case '42501':
      return [
        `У пользователя "${user}" нет прав создать базу "${database}" или таблицы в ней.`,
        'Укажите в DATABASE_URL пользователя postgres или выдайте права: ALTER USER имя CREATEDB;',
      ];
    case 'ECONNREFUSED':
      return [
        'PostgreSQL не отвечает: сервер базы не запущен или слушает другой порт.',
        'Запустите базу (службу postgresql-x64-NN в «Службах» Windows или docker compose up -d) и проверьте порт в DATABASE_URL.',
      ];
    case 'ENOTFOUND':
      return ['Не найден хост базы данных из DATABASE_URL. Для локальной базы используйте localhost.'];
    default:
      return [`Ошибка: ${err.message}`, ...envHint];
  }
}
