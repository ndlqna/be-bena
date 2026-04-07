const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

const resolveRoleFromEmail = (email) => {
  const raw = process.env.ADMIN_EMAILS || '';
  const admins = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(String(email || '').toLowerCase()) ? 'admin' : 'user';
};

const register = async (req, res) => {
  try {
    const { displayName, email, password, confirmPassword } = req.body;

    // Validation
    if (!displayName || !email || !password || !confirmPassword) {
      return res
        .status(400)
        .json({ error: 'Vui lòng điền đầy đủ thông tin.' });
    }

    if (!email.match(/^[\w.+-]+@[\w-]+\.[a-z]{2,}$/)) {
      return res.status(400).json({ error: 'Email không hợp lệ.' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    if (password !== confirmPassword) {
      return res
        .status(400)
        .json({ error: 'Mật khẩu xác nhận không khớp.' });
    }

    const connection = await pool.getConnection();

    try {
      // Check if email exists
      const [existingUsers] = await connection.query(
        'SELECT id FROM users WHERE email = ?',
        [email.toLowerCase()]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({ error: 'Email đã được sử dụng.' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const userId = uuidv4();
      const username = email.split('@')[0];
      const createdAt = new Date().toISOString();

      await connection.query(
        'INSERT INTO users (id, username, email, displayName, password, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, username, email.toLowerCase(), displayName, hashedPassword, createdAt]
      );

      const token = generateToken(userId);

      res.status(201).json({
        message: 'Đăng ký thành công',
        token,
        user: {
          id: userId,
          username,
          email: email.toLowerCase(),
          displayName,
          createdAt,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: 'Vui lòng nhập email và mật khẩu.' });
    }

    const connection = await pool.getConnection();

    try {
      // Get user
      const [users] = await connection.query(
        'SELECT id, username, email, displayName, password, createdAt FROM users WHERE email = ?',
        [email.toLowerCase()]
      );

      if (users.length === 0) {
        return res.status(400).json({ error: 'Email không tồn tại.' });
      }

      const user = users[0];

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(400).json({ error: 'Mật khẩu không đúng.' });
      }

      const actualRole = resolveRoleFromEmail(user.email);
      const requestedRole = (role || 'user').toLowerCase();
      if (requestedRole === 'admin' && actualRole !== 'admin') {
        return res.status(403).json({
          error: 'Tài khoản này không có quyền admin.',
        });
      }

      const token = generateToken(user.id);

      res.json({
        message: 'Đăng nhập thành công',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          displayName: user.displayName,
          role: actualRole,
          createdAt: user.createdAt,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getProfile = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [users] = await connection.query(
        'SELECT id, username, email, displayName, createdAt FROM users WHERE id = ?',
        [req.userId]
      );

      if (users.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = users[0];
      res.json({
        user: {
          ...user,
          role: resolveRoleFromEmail(user.email),
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { displayName } = req.body;

    if (!displayName || displayName.trim() === '') {
      return res.status(400).json({ error: 'Display name không được trống.' });
    }

    const connection = await pool.getConnection();

    try {
      await connection.query(
        'UPDATE users SET displayName = ? WHERE id = ?',
        [displayName, req.userId]
      );

      const [users] = await connection.query(
        'SELECT id, username, email, displayName, createdAt FROM users WHERE id = ?',
        [req.userId]
      );

      res.json({
        message: 'Cập nhật thành công',
        user: users[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
