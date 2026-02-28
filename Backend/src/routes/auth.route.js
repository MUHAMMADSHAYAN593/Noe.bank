const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

/* POST /api/auth/register */
router.post('/register', authController.userRegisterController);

/* POST /api/auth/login */
router.post('/login', authController.userLoginController);

/**
 * - POST User Logout Controller
 * - POST /api/accounts/logout
 * - Protected Route (Requires Authentication)
 */
router.post('/logout', authMiddleware.authMiddleware, authController.userLogoutController);
    
module.exports = router;

