// middleware/auth.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'arce-dev-secret-change-in-production';

// Attaches req.user if a valid token cookie is present. Does not block the request.
function attachUser(req, res, next) {
  const token = req.cookies && req.cookies.arce_token;
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
}

// Blocks the request unless a valid token is present.
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'You must be signed in to do that.' });
  }
  next();
}

module.exports = { attachUser, requireAuth, JWT_SECRET };
