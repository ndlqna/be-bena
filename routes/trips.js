const express = require('express');
const tripsController = require('../controllers/tripsController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware); // All routes require authentication

router.get('/', tripsController.getAllTrips);
router.post('/', tripsController.createTrip);
router.get('/:id', tripsController.getTripById);
router.put('/:id', tripsController.updateTrip);
router.delete('/:id', tripsController.deleteTrip);

module.exports = router;
