-- Начальные данные: категории и блюда меню.
-- ON CONFLICT DO NOTHING — повторный запуск не создаёт дубликатов и не затирает правки.

INSERT INTO categories (name, sort_order) VALUES
  ('Starters', 1),
  ('Main Dish', 2),
  ('Desserts', 3),
  ('Drinks', 4)
ON CONFLICT (name) DO NOTHING;

INSERT INTO menu_items (category_id, name, description, price, image_url, featured, sort_order)
SELECT c.id, v.name, v.description, v.price, v.image_url, v.featured, v.sort_order
FROM (VALUES
  ('Starters',  'Greek Salad',          'Tomatoes, cucumber, red onion, olives, feta and oregano dressing',   12.00, 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80', TRUE,  1),
  ('Starters',  'Bruschetta Trio',      'Grilled sourdough with tomato-basil, mushroom and ricotta toppings',  9.50, 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600&q=80', FALSE, 2),
  ('Starters',  'Pumpkin Soup',         'Roasted pumpkin, coconut cream, toasted seeds',                       8.00, 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?w=600&q=80', FALSE, 3),
  ('Main Dish', 'Grilled Salmon',       'Atlantic salmon, lemon butter, asparagus and baby potatoes',         24.00, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80', TRUE,  1),
  ('Main Dish', 'Buddha Bowl',          'Quinoa, chickpeas, avocado, roasted vegetables, tahini',             16.00, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', TRUE,  2),
  ('Main Dish', 'Ribeye Steak',         'Dry-aged ribeye, chimichurri, grilled greens',                       32.00, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80', FALSE, 3),
  ('Main Dish', 'Pasta Primavera',      'Fresh pasta, seasonal vegetables, parmesan, olive oil',              15.00, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&q=80', FALSE, 4),
  ('Desserts',  'Berry Cheesecake',     'Baked vanilla cheesecake with forest berries',                        8.50, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80', TRUE,  1),
  ('Desserts',  'Chocolate Fondant',    'Warm dark chocolate cake, vanilla ice cream',                         9.00, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80', FALSE, 2),
  ('Drinks',    'Green Detox Smoothie', 'Spinach, apple, banana, ginger, lime',                                6.00, 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=600&q=80', FALSE, 1),
  ('Drinks',    'Fresh Lemonade',       'Lemon, mint, cane sugar, sparkling water',                            4.50, 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&q=80', FALSE, 2)
) AS v (category, name, description, price, image_url, featured, sort_order)
JOIN categories c ON c.name = v.category
ON CONFLICT (name) DO NOTHING;
