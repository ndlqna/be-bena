const express = require('express');
const destinationsController = require('../controllers/destinationsController');

const router = express.Router();

router.get('/', destinationsController.getAllDestinations);
router.get('/search', destinationsController.searchDestinations);
router.get('/regions/all', destinationsController.getAllRegions);
router.get('/filter', destinationsController.filterByRegion);
router.get('/:id', destinationsController.getDestinationById);
router.post('/', destinationsController.addDestination);
router.put('/:id', destinationsController.updateDestination);
router.delete('/:id', destinationsController.deleteDestination);

module.exports = router;
