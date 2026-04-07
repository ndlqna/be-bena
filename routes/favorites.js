const express = require('express');
const favoritesController = require('../controllers/favoritesController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware); // All routes require authentication

router.get('/', favoritesController.getFavorites);
router.get('/:destinationId', favoritesController.isFavorite);
router.post('/:destinationId', favoritesController.addFavorite);
router.delete('/:destinationId', favoritesController.removeFavorite);

module.exports = router;
