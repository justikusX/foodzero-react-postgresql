import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import { initDatabase, pool } from './db/index.js';
import { loadUser } from './session.js';
import authRoutes from './routes/auth.js';
import menuRoutes from './routes/menu.js';
import reservationRoutes from './routes/reservations.js';

const PORT = Number(process.env.PORT) || 3001;
const DIST = fileURLToPath(new URL('../dist', import.meta.url));

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

const api = express.Router();
api.use(loadUser);
api.get('/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});
api.use('/auth', authRoutes);
api.use('/menu', menuRoutes);
api.use('/reservations', reservationRoutes);
api.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use('/api', api);

// В продакшене (после npm run build) этот же сервер отдаёт собранный сайт.
if (existsSync(DIST)) {
  app.use(express.static(DIST));
  app.use((req, res, next) => (req.method === 'GET' ? res.sendFile('index.html', { root: DIST }) : next()));
}

// Express 5 сам передаёт сюда ошибки из async-обработчиков.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON' });
  console.error(err);
  res.status(500).json({ error: 'Ошибка сервера. Попробуйте ещё раз.' });
});

try {
  await initDatabase();
} catch (err) {
  console.error(`Не удалось подключиться к PostgreSQL (${err.message}).`);
  console.error('Проверьте, что база запущена и DATABASE_URL в .env указан верно.');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API FoodZero: http://localhost:${PORT}/api`);
});
