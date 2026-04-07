const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

// Get all trips for user
const getAllTrips = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [trips] = await connection.query(
        'SELECT * FROM trips WHERE userId = ? ORDER BY createdAt DESC',
        [req.userId]
      );

      // Parse JSON fields
      const formattedTrips = trips.map(trip => ({
        ...trip,
        itinerary: trip.itinerary ? JSON.parse(trip.itinerary) : null,
        budgetBreakdown: trip.budgetBreakdown ? JSON.parse(trip.budgetBreakdown) : null,
      }));

      res.json({ trips: formattedTrips });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get trips error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single trip
const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [trips] = await connection.query(
        'SELECT * FROM trips WHERE id = ? AND userId = ?',
        [id, req.userId]
      );

      if (trips.length === 0) {
        return res.status(404).json({ error: 'Trip not found' });
      }

      const trip = trips[0];
      if (trip.itinerary) trip.itinerary = JSON.parse(trip.itinerary);
      if (trip.budgetBreakdown) trip.budgetBreakdown = JSON.parse(trip.budgetBreakdown);

      res.json({ trip });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get trip error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new trip
const createTrip = async (req, res) => {
  try {
    const {
      name,
      destinationId,
      destinationName,
      days,
      budget,
      startDate,
      endDate,
      notes,
      itinerary,
      budgetBreakdown,
    } = req.body;

    if (!name || !destinationId || !destinationName || !days || !budget) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const connection = await pool.getConnection();

    try {
      const id = uuidv4();
      const createdAt = new Date().toISOString();
      const itineraryStr = itinerary ? JSON.stringify(itinerary) : null;
      const budgetBreakdownStr = budgetBreakdown
        ? JSON.stringify(budgetBreakdown)
        : null;

      await connection.query(
        'INSERT INTO trips (id, userId, name, destinationId, destinationName, days, budget, startDate, endDate, notes, itinerary, budgetBreakdown, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          id,
          req.userId,
          name,
          destinationId,
          destinationName,
          days,
          budget,
          startDate || null,
          endDate || null,
          notes || '',
          itineraryStr,
          budgetBreakdownStr,
          createdAt,
        ]
      );

      res.status(201).json({
        message: 'Trip created successfully',
        trip: {
          id,
          userId: req.userId,
          name,
          destinationId,
          destinationName,
          days,
          budget,
          startDate: startDate || null,
          endDate: endDate || null,
          notes: notes || '',
          itinerary,
          budgetBreakdown,
          createdAt,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update trip
const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      destinationId,
      destinationName,
      days,
      budget,
      startDate,
      endDate,
      notes,
      itinerary,
      budgetBreakdown,
    } = req.body;

    const connection = await pool.getConnection();

    try {
      // Check ownership
      const [trips] = await connection.query(
        'SELECT * FROM trips WHERE id = ? AND userId = ?',
        [id, req.userId]
      );

      if (trips.length === 0) {
        return res.status(404).json({ error: 'Trip not found' });
      }

      const itineraryStr = itinerary ? JSON.stringify(itinerary) : null;
      const budgetBreakdownStr = budgetBreakdown
        ? JSON.stringify(budgetBreakdown)
        : null;

      await connection.query(
        'UPDATE trips SET name = ?, destinationId = ?, destinationName = ?, days = ?, budget = ?, startDate = ?, endDate = ?, notes = ?, itinerary = ?, budgetBreakdown = ? WHERE id = ?',
        [
          name || trips[0].name,
          destinationId || trips[0].destinationId,
          destinationName || trips[0].destinationName,
          days || trips[0].days,
          budget || trips[0].budget,
          startDate !== undefined ? startDate : trips[0].startDate,
          endDate !== undefined ? endDate : trips[0].endDate,
          notes !== undefined ? notes : trips[0].notes,
          itineraryStr || trips[0].itinerary,
          budgetBreakdownStr || trips[0].budgetBreakdown,
          id,
        ]
      );

      res.json({ message: 'Trip updated successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update trip error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete trip
const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      // Check ownership
      const [trips] = await connection.query(
        'SELECT * FROM trips WHERE id = ? AND userId = ?',
        [id, req.userId]
      );

      if (trips.length === 0) {
        return res.status(404).json({ error: 'Trip not found' });
      }

      await connection.query('DELETE FROM trips WHERE id = ?', [id]);

      res.json({ message: 'Trip deleted successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
};
