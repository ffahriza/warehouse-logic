const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'replace-with-a-private-secret';
const MOCK_AUTH = process.env.MOCK_AUTH === 'true';

function authenticateToken(req, res, next) {
  if (MOCK_AUTH) {
    req.user = { id: 1, username: 'demo', role: 'admin' };
    return next();
  }

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (error, user) => {
    if (error) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.user = user;
    next();
  });
}

module.exports = { authenticateToken };
