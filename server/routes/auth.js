import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/index.js';
import { startSession, endSession, publicUser } from '../session.js';
import { validateRegistration } from '../../src/lib/validation.js';

const router = Router();

const normEmail = (v) => String(v ?? '').trim().toLowerCase();

router.get('/me', (req, res) => {
  res.json({ user: req.user });
});

router.post('/register', async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = normEmail(req.body?.email);
  const password = String(req.body?.password ?? '');

  const errors = validateRegistration({ name, email, password, password2: password });
  if (errors.length) return res.status(400).json({ error: errors[0], errors });

  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email, name, created_at`,
    [email, name, passwordHash]
  );
  if (!rows.length) return res.status(409).json({ error: 'Пользователь с таким email уже есть' });

  await startSession(res, rows[0].id);
  res.status(201).json({ user: publicUser(rows[0]) });
});

router.post('/login', async (req, res) => {
  const email = normEmail(req.body?.email);
  const password = String(req.body?.password ?? '');

  const { rows } = await query('SELECT id, email, name, password_hash, created_at FROM users WHERE email = $1', [email]);
  const user = rows[0];
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!ok) return res.status(401).json({ error: 'Неверный email или пароль' });

  await startSession(res, user.id);
  res.json({ user: publicUser(user) });
});

router.post('/logout', async (req, res) => {
  await endSession(req, res);
  res.status(204).end();
});

export default router;
