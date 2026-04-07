const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

// Get all destinations
const getAllDestinations = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [destinations] = await connection.query(
        'SELECT * FROM destinations ORDER BY name ASC'
      );

      // Parse JSON fields
      const formattedDestinations = destinations.map(dest => ({
        ...dest,
        category: dest.category ? JSON.parse(dest.category) : [],
        tags: dest.tags ? JSON.parse(dest.tags) : [],
        highlights: dest.highlights ? JSON.parse(dest.highlights) : [],
      }));

      res.json({ destinations: formattedDestinations });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get destinations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single destination
const getDestinationById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [destinations] = await connection.query(
        'SELECT * FROM destinations WHERE id = ?',
        [id]
      );

      if (destinations.length === 0) {
        return res.status(404).json({ error: 'Destination not found' });
      }

      const dest = destinations[0];
      dest.category = dest.category ? JSON.parse(dest.category) : [];
      dest.tags = dest.tags ? JSON.parse(dest.tags) : [];
      dest.highlights = dest.highlights ? JSON.parse(dest.highlights) : [];

      res.json({ destination: dest });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get destination error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Search destinations
const searchDestinations = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === '') {
      return res.json({ destinations: [] });
    }

    const connection = await pool.getConnection();

    try {
      const searchQuery = `%${q.toLowerCase()}%`;

      const [destinations] = await connection.query(
        'SELECT * FROM destinations WHERE LOWER(name) LIKE ? OR LOWER(region) LIKE ? OR LOWER(description) LIKE ? OR LOWER(tags) LIKE ?',
        [searchQuery, searchQuery, searchQuery, searchQuery]
      );

      const formattedDestinations = destinations.map(dest => ({
        ...dest,
        category: dest.category ? JSON.parse(dest.category) : [],
        tags: dest.tags ? JSON.parse(dest.tags) : [],
        highlights: dest.highlights ? JSON.parse(dest.highlights) : [],
      }));

      res.json({ destinations: formattedDestinations });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Search destinations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Filter by region
const filterByRegion = async (req, res) => {
  try {
    const { region } = req.query;

    const connection = await pool.getConnection();

    try {
      let destinations;

      if (!region || region === 'Tất cả') {
        [destinations] = await connection.query('SELECT * FROM destinations ORDER BY name ASC');
      } else {
        [destinations] = await connection.query(
          'SELECT * FROM destinations WHERE region = ? ORDER BY name ASC',
          [region]
        );
      }

      const formattedDestinations = destinations.map(dest => ({
        ...dest,
        category: dest.category ? JSON.parse(dest.category) : [],
        tags: dest.tags ? JSON.parse(dest.tags) : [],
        highlights: dest.highlights ? JSON.parse(dest.highlights) : [],
      }));

      res.json({ destinations: formattedDestinations });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Filter by region error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all regions
const getAllRegions = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        'SELECT DISTINCT region FROM destinations ORDER BY region ASC'
      );

      const regions = result.map(r => r.region);

      res.json({ regions });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get regions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Add custom destination (user-added)
const addDestination = async (req, res) => {
  try {
    const {
      name,
      region,
      category,
      description,
      rating,
      imageUrl,
      lat,
      lng,
      tags,
      highlights,
    } = req.body;

    if (!name || !region || !lat || !lng) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const connection = await pool.getConnection();

    try {
      const id = uuidv4();
      const categoryStr = JSON.stringify(category || []);
      const tagsStr = JSON.stringify(tags || []);
      const highlightsStr = JSON.stringify(highlights || []);

      await connection.query(
        'INSERT INTO destinations (id, name, region, category, description, rating, imageUrl, lat, lng, tags, highlights, isUserAdded) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          id,
          name,
          region,
          categoryStr,
          description || '',
          rating || 0,
          imageUrl || '',
          lat,
          lng,
          tagsStr,
          highlightsStr,
          true,
        ]
      );

      res.status(201).json({
        message: 'Destination added successfully',
        destination: {
          id,
          name,
          region,
          category: category || [],
          description: description || '',
          rating: rating || 0,
          imageUrl: imageUrl || '',
          lat,
          lng,
          tags: tags || [],
          highlights: highlights || [],
          isUserAdded: true,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Add destination error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      region,
      category,
      description,
      rating,
      imageUrl,
      lat,
      lng,
      tags,
      highlights,
    } = req.body;

    const connection = await pool.getConnection();

    try {
      const [existing] = await connection.query(
        'SELECT id FROM destinations WHERE id = ?',
        [id]
      );
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Destination not found' });
      }

      await connection.query(
        'UPDATE destinations SET name = ?, region = ?, category = ?, description = ?, rating = ?, imageUrl = ?, lat = ?, lng = ?, tags = ?, highlights = ? WHERE id = ?',
        [
          name,
          region,
          JSON.stringify(category || []),
          description || '',
          rating || 0,
          imageUrl || '',
          lat,
          lng,
          JSON.stringify(tags || []),
          JSON.stringify(highlights || []),
          id,
        ]
      );

      res.json({ message: 'Destination updated successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update destination error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [existing] = await connection.query(
        'SELECT id FROM destinations WHERE id = ?',
        [id]
      );
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Destination not found' });
      }

      await connection.query('DELETE FROM destinations WHERE id = ?', [id]);
      res.json({ message: 'Destination deleted successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete destination error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllDestinations,
  getDestinationById,
  searchDestinations,
  filterByRegion,
  getAllRegions,
  addDestination,
  updateDestination,
  deleteDestination,
};
