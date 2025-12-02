const express = require('express');
const router = express.Router();
const { createSale, getAllSales } = require('../controllers/sellController');
const authMiddleware = require('../middlewares/authMiddleware'); // your auth middleware

// Fetch all sales
router.get('/all', authMiddleware, getAllSales);

// Create new sale
router.post('/create', authMiddleware, createSale);

module.exports = router;
