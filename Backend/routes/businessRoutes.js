const express = require('express');
const router = express.Router();
const businessController = require('../controllers/businessController');
const authMiddleware = require('../middlewares/authMiddleware');

// Protected routes (require authentication)
router.post('/register', authMiddleware, businessController.registerBusiness);
router.get('/', authMiddleware, businessController.getUserBusinesses);

module.exports = router;