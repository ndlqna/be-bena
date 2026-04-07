require('dotenv').config();

const adminKeyMiddleware = (req, res, next) => {
  const incomingKey = req.headers['x-admin-key'];
  const expectedKey = process.env.ADMIN_KEY;

  if (!expectedKey) {
    return res.status(500).json({ error: 'ADMIN_KEY is not configured' });
  }

  if (!incomingKey || incomingKey !== expectedKey) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
};

module.exports = adminKeyMiddleware;
