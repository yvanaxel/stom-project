const express = require('express')
const { registerUser, loginUser, getCurrentUser, requestPasswordReset, resetPasswordWithToken, logoutUser } = require('../controllers/authController')
const authMiddleware = require('../middlewares/authMiddleware')

const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginUser)
router.get("/verify/token", authMiddleware, getCurrentUser)
router.post("/reset-password", requestPasswordReset)
router.post('/reset-password/:token', resetPasswordWithToken);
router.post("/logout", logoutUser)
module.exports = router;
