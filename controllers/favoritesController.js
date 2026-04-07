const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

// Get all favorites for user
const getFavorites = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [favorites] = await connection.query(
        'SELECT DISTINCT destinationId FROM favorites WHERE userId = ? ORDER BY addedAt DESC',
        [req.userId]
      );

      const destinationIds = favorites.map(f => f.destinationId);

      if (destinationIds.length === 0) {
        return res.json({ favorites: [] });
      }

      // Get destination details
      const placeholders = destinationIds.map(() => '?').join(',');
      const [destinations] = await connection.query(
        `SELECT * FROM destinations WHERE id IN (${placeholders})`,
        destinationIds
      );

      const formattedDestinations = destinations.map(dest => ({
        ...dest,
        category: dest.category ? JSON.parse(dest.category) : [],
        tags: dest.tags ? JSON.parse(dest.tags) : [],
        highlights: dest.highlights ? JSON.parse(dest.highlights) : [],
      }));

      res.json({ favorites: formattedDestinations });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Check if destination is favorite
const isFavorite = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const connection = await pool.getConnection();

    try {
      const [favorites] = await connection.query(
        'SELECT * FROM favorites WHERE userId = ? AND destinationId = ?',
        [req.userId, destinationId]
      );

      res.json({ isFavorite: favorites.length > 0 });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Add favorite
const addFavorite = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const connection = await pool.getConnection();

    try {
      // Check if already favorited
      const [existing] = await connection.query(
        'SELECT * FROM favorites WHERE userId = ? AND destinationId = ?',
        [req.userId, destinationId]
      );

      if (existing.length > 0) {
        return res.status(400).json({ error: 'Already in favorites' });
      }

      const id = uuidv4();
      const addedAt = new Date().toISOString();

      await connection.query(
        'INSERT INTO favorites (id, userId, destinationId, addedAt) VALUES (?, ?, ?, ?)',
        [id, req.userId, destinationId, addedAt]
      );

      res.status(201).json({ message: 'Added to favorites' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Remove favorite
const removeFavorite = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const connection = await pool.getConnection();

    try {
      const result = await connection.query(
        'DELETE FROM favorites WHERE userId = ? AND destinationId = ?',
        [req.userId, destinationId]
      );

      if (result[0].affectedRows === 0) {
        return res.status(404).json({ error: 'Not in favorites' });
      }

      res.json({ message: 'Removed from favorites' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getFavorites,
  isFavorite,
  addFavorite,
  removeFavorite,
};
