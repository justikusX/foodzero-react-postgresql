import { Router } from 'express';
import { query } from '../db/index.js';

const router = Router();

const ITEM_FIELDS = `
  m.id, c.name AS category, m.name, m.description, m.price::float8 AS price,
  m.image_url AS "imageUrl", m.featured, m.sort_order AS "sortOrder"`;

// Всё меню, сгруппированное по категориям: [{ category, items: [...] }]
router.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT ${ITEM_FIELDS}
       FROM menu_items m JOIN categories c ON c.id = m.category_id
      ORDER BY c.sort_order, c.name, m.sort_order, m.name`
  );
  const groups = [];
  for (const item of rows) {
    let group = groups[groups.length - 1];
    if (!group || group.category !== item.category) {
      group = { category: item.category, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  res.json(groups);
});

// Рекомендуемые блюда для главной страницы.
router.get('/featured', async (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 4, 1), 20);
  const { rows } = await query(
    `SELECT ${ITEM_FIELDS}
       FROM menu_items m JOIN categories c ON c.id = m.category_id
      WHERE m.featured
      ORDER BY c.sort_order, m.sort_order, m.name
      LIMIT $1`,
    [limit]
  );
  res.json(rows);
});

export default router;
