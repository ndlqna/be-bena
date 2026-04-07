const express = require('express');
const adminController = require('../controllers/adminController');
const adminKeyMiddleware = require('../middleware/admin_key');

const router = express.Router();

router.use(adminKeyMiddleware);

router.get('/stats', adminController.getStats);
router.get('/users', adminController.listUsers);
router.get('/trips', adminController.listTrips);
router.delete('/users/:id', adminController.deleteUser);
router.delete('/trips/:id', adminController.deleteTrip);

module.exports = router;
