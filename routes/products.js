// routes/products.js
const express = require('express');
const db = require('../config/db');

const router = express.Router();

function serialize(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    tag: row.tag,
    price: row.price,
    originalPrice: row.original_price,
    description: row.description,
    image: row.image_url,
    sizes: row.sizes ? JSON.parse(row.sizes) : null,
    stock: row.stock,
    reviews: row.rating_count,
  };
}

// GET /api/products?category=Clothing&sort=price-asc
router.get('/', (req, res) => {
  const { category, sort } = req.query;
  let sql = 'SELECT * FROM products';
  const params = [];

  if (category && category !== 'All') {
    if (category === 'Sale') {
      sql += ' WHERE tag = ? OR original_price IS NOT NULL';
      params.push('Sale');
    } else if (category === 'New') {
      sql += ' WHERE tag = ?';
      params.push('New');
    } else {
      sql += ' WHERE category = ?';
      params.push(category);
    }
  }

  if (sort === 'price-asc') sql += ' ORDER BY price ASC';
  else if (sort === 'price-desc') sql += ' ORDER BY price DESC';
  else if (sort === 'name') sql += ' ORDER BY name ASC';
  else sql += ' ORDER BY id ASC';

  const rows = db.prepare(sql).all(...params);
  res.json({ products: rows.map(serialize) });
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product: serialize(row) });
});

module.exports = router;
