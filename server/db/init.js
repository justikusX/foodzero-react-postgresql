// npm run db:init — создать таблицы и заполнить меню (сервер делает это и сам при запуске).
import { initDatabase, explainDbError, pool } from './index.js';

try {
  await initDatabase();
  console.log('База данных готова: таблицы созданы, меню заполнено.');
} catch (err) {
  console.error('Не удалось подготовить базу данных.');
  for (const line of explainDbError(err)) console.error(line);
  process.exitCode = 1;
} finally {
  await pool.end();
}
