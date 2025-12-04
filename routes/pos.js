const express = require('express');
const router = express.Router();
const posController = require('../controllers/posController');
const { protect } = require('../middleware/auth');

// Create a sale (requires auth)
router.post('/sales', protect, posController.createSale);
router.get('/sales', protect, posController.listSales);
router.get('/sales/:id', protect, posController.getSale);

module.exports = router;
