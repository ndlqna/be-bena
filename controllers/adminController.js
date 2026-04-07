const pool = require('../config/database');

const getStats = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    try {
      const [[users]] = await connection.query('SELECT COUNT(*) AS total FROM users');
      const [[destinations]] = await connection.query('SELECT COUNT(*) AS total FROM destinations');
      const [[trips]] = await connection.query('SELECT COUNT(*) AS total FROM trips');
      const [[favorites]] = await connection.query('SELECT COUNT(*) AS total FROM favorites');

      res.json({
        stats: {
          users: users.total,
          destinations: destinations.total,
          trips: trips.total,
          favorites: favorites.total,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const listUsers = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        'SELECT id, username, email, displayName, createdAt FROM users ORDER BY createdAt DESC'
      );
      res.json({ users: rows });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Admin list users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const listTrips = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT 
          t.id, t.userId, t.name, t.destinationName, t.days, t.budget, t.createdAt,
          u.displayName AS userDisplayName, u.email AS userEmail
        FROM trips t
        JOIN users u ON u.id = t.userId
        ORDER BY t.createdAt DESC`
      );
      res.json({ trips: rows });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Admin list trips error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query('DELETE FROM users WHERE id = ?', [id]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ message: 'User deleted successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query('DELETE FROM trips WHERE id = ?', [id]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Trip not found' });
      }
      res.json({ message: 'Trip deleted successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Admin delete trip error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getStats,
  listUsers,
  listTrips,
  deleteUser,
  deleteTrip,
};
