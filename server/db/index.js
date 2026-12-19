import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error('Не задана переменная DATABASE_URL. Скопируйте .env.example в .env и укажите строку подключения к PostgreSQL.');
  process.exit(1);
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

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
