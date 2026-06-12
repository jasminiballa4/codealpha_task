// routes/orders.js
const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const TAX_RATE = 0.08;
const DELIVERY_FEES = { standard: 0, express: 12, overnight: 28 };

function generateOrderRef() {
  const last = db.prepare(
    "SELECT order_ref FROM orders ORDER BY id DESC LIMIT 1"
  ).get();
  let nextNum = 1;
  if (last) {
    const match = last.order_ref.match(/(\d+)$/);
    if (match) nextNum = parseInt(match[1], 10) + 1;
  }
  return `ARC-${String(nextNum).padStart(4, '0')}`;
}

// POST /api/orders  — place a new order. Requires sign-in.
router.post('/', requireAuth, (req, res) => {
  const {
    items, email, firstName, lastName,
    address, city, postcode, country, deliveryMethod,
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }
  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  // Validate products & compute totals server-side (never trust client prices)
  const productStmt = db.prepare('SELECT * FROM products WHERE id = ?');
  let subtotal = 0;
  const validatedItems = [];

  for (const item of items) {
    const product = productStmt.get(item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product ${item.productId} not found.` });
    }
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    subtotal += product.price * qty;
    validatedItems.push({
      productId: product.id,
      name: product.name,
      size: item.size || null,
      unitPrice: product.price,
      quantity: qty,
    });
  }

  const deliveryFee = DELIVERY_FEES[deliveryMethod] ?? 0;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax + deliveryFee;
  const orderRef = generateOrderRef();

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_ref, user_id, email, first_name, last_name,
      shipping_address, shipping_city, shipping_postcode, shipping_country,
      delivery_method, delivery_fee, subtotal, tax, total
    ) VALUES (
      @orderRef, @userId, @email, @firstName, @lastName,
      @address, @city, @postcode, @country,
      @deliveryMethod, @deliveryFee, @subtotal, @tax, @total
    )
  `);

  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, size, unit_price, quantity)
    VALUES (@orderId, @productId, @name, @size, @unitPrice, @quantity)
  `);

  const placeOrder = db.transaction(() => {
    const result = insertOrder.run({
      orderRef,
      userId: req.user.id,
      email,
      firstName: firstName || req.user.firstName,
      lastName: lastName || req.user.lastName,
      address: address || null,
      city: city || null,
      postcode: postcode || null,
      country: country || null,
      deliveryMethod: deliveryMethod || 'standard',
      deliveryFee,
      subtotal,
      tax,
      total,
    });
    const orderId = result.lastInsertRowid;
    for (const item of validatedItems) {
      insertItem.run({ orderId, ...item });
    }
    return orderId;
  });

  const orderId = placeOrder();

  res.status(201).json({
    order: {
      id: orderId,
      orderRef,
      subtotal,
      tax,
      deliveryFee,
      total,
      status: 'confirmed',
      items: validatedItems,
    },
  });
});

// GET /api/orders — order history for the signed-in user
router.get('/', requireAuth, (req, res) => {
  const orders = db.prepare(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC'
  ).all(req.user.id);

  const itemStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

  const result = orders.map(o => ({
    id: o.id,
    orderRef: o.order_ref,
    total: o.total,
    subtotal: o.subtotal,
    tax: o.tax,
    deliveryFee: o.delivery_fee,
    status: o.status,
    createdAt: o.created_at,
    items: itemStmt.all(o.id).map(i => ({
      productId: i.product_id,
      name: i.product_name,
      size: i.size,
      unitPrice: i.unit_price,
      quantity: i.quantity,
    })),
  }));

  res.json({ orders: result });
});

// GET /api/orders/:orderRef — single order detail (must belong to user)
router.get('/:orderRef', requireAuth, (req, res) => {
  const order = db.prepare(
    'SELECT * FROM orders WHERE order_ref = ? AND user_id = ?'
  ).get(req.params.orderRef, req.user.id);

  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);

  res.json({
    order: {
      id: order.id,
      orderRef: order.order_ref,
      subtotal: order.subtotal,
      tax: order.tax,
      deliveryFee: order.delivery_fee,
      total: order.total,
      status: order.status,
      createdAt: order.created_at,
      shipping: {
        address: order.shipping_address,
        city: order.shipping_city,
        postcode: order.shipping_postcode,
        country: order.shipping_country,
        method: order.delivery_method,
      },
      items: items.map(i => ({
        productId: i.product_id,
        name: i.product_name,
        size: i.size,
        unitPrice: i.unit_price,
        quantity: i.quantity,
      })),
    },
  });
});

module.exports = router;
