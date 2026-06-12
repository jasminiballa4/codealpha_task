# ARCÉ — Full-Stack E-Commerce Store

A complete e-commerce site: Express.js + SQLite backend, vanilla HTML/CSS/JS frontend.

## Features

- Product catalog with category filters, sorting, and detail pages
- Shopping cart (persisted in browser storage)
- User registration & login (bcrypt password hashing, JWT auth via HTTP-only cookies)
- Checkout & order processing, with server-side price validation
- Order history stored in SQLite (`arce.db`)

## Stack

- **Backend:** Express.js, better-sqlite3, bcryptjs, jsonwebtoken, cookie-parser
- **Frontend:** Single HTML file (`public/index.html`) — vanilla JS, no build step
- **Database:** SQLite (file-based, zero setup)

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Copy the environment file and set a real secret:
   ```
   cp .env.example .env
   ```
   Edit `.env` and set `JWT_SECRET` to a long random string.

3. Seed the database with the product catalog:
   ```
   npm run seed
   ```
   This creates `arce.db` and populates the `products` table. Safe to run once;
   it skips seeding if products already exist.

4. Start the server:
   ```
   npm start
   ```

5. Open **http://localhost:3000** in your browser.

## Project structure

```
arce-store/
├── server.js              Express app entry point
├── config/
│   ├── db.js               SQLite connection + schema (creates tables)
│   └── seed.js             Seeds the products table
├── middleware/
│   └── auth.js             JWT cookie verification
├── routes/
│   ├── auth.js              /api/auth/register, /login, /logout, /me
│   ├── products.js          /api/products, /api/products/:id
│   └── orders.js             /api/orders (place order, history, detail)
├── public/
│   └── index.html          Full frontend (HTML+CSS+JS, single file)
└── arce.db                 SQLite database (created on first run)
```

## API reference

### Auth
| Method | Route | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | `{firstName, lastName, email, password}` | Creates account, sets session cookie |
| POST | `/api/auth/login` | `{email, password}` | Sets session cookie |
| POST | `/api/auth/logout` | — | Clears session cookie |
| GET | `/api/auth/me` | — | Returns current user or `null` |

### Products
| Method | Route | Query params | Notes |
|---|---|---|---|
| GET | `/api/products` | `category`, `sort` | `category`: All / New / Sale / Clothing / Accessories / Home. `sort`: price-asc / price-desc / name |
| GET | `/api/products/:id` | — | Single product detail |

### Orders (require sign-in)
| Method | Route | Body | Notes |
|---|---|---|---|
| POST | `/api/orders` | `{items, email, firstName, lastName, address, city, postcode, country, deliveryMethod}` | `items`: `[{productId, size, quantity}]`. Prices computed server-side. |
| GET | `/api/orders` | — | Order history for the signed-in user |
| GET | `/api/orders/:orderRef` | — | Single order detail |

## Notes

- The cart is stored in `localStorage` on the client (works without sign-in);
  sign-in is required only at checkout, matching common store UX.
- Passwords are hashed with bcrypt — never stored in plain text.
- Auth uses an HTTP-only JWT cookie, so tokens aren't accessible to JS/XSS.
- Order totals (subtotal, tax, delivery, total) are recalculated server-side
  from the database, so the client can't tamper with prices.
- To reset the database, delete `arce.db` (and `.db-wal`/`.db-shm` if present)
  and re-run `npm run seed`.
