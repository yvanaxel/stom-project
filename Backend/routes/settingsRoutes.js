const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const authenticate = require('../middlewares/authMiddleware'); // assumes JWT middleware

router.use(authenticate);

router.get('/all', settingsController.getSettings);
router.post('/', settingsController.saveSettings);
router.put('/', settingsController.saveSettings); // for full replace
router.patch('/', settingsController.updateSection);
router.delete('/', settingsController.deleteSettings);

module.exports = router;
