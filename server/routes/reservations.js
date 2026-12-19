import { Router } from 'express';
import { query } from '../db/index.js';
import { requireAuth } from '../session.js';
import { validateReservation } from '../../src/lib/validation.js';

const router = Router();

const FIELDS = `id, name, email, phone, guests, reserved_at AS "reservedAt", comment, created_at AS "createdAt"`;

// Бронирования текущего пользователя (новые сверху).
router.get('/', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT ${FIELDS} FROM reservations WHERE user_id = $1 ORDER BY reserved_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Новое бронирование. Гости тоже могут бронировать — тогда user_id = NULL.
router.post('/', async (req, res) => {
  const b = req.body ?? {};
  const data = {
    name: String(b.name ?? '').trim(),
    email: String(b.email ?? '').trim().toLowerCase(),
    phone: String(b.phone ?? '').trim(),
    guests: Number(b.guests),
    reservedAt: new Date(b.reservedAt),
    comment: String(b.comment ?? '').trim(),
  };

  const errors = validateReservation(data);
  if (errors.length) return res.status(400).json({ error: errors[0], errors });

  const { rows } = await query(
    `INSERT INTO reservations (user_id, name, email, phone, guests, reserved_at, comment)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${FIELDS}`,
    [req.user?.id ?? null, data.name, data.email, data.phone, data.guests, data.reservedAt, data.comment || null]
  );
  res.status(201).json(rows[0]);
});

export default router;
