
const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');

const authenticateToken = require('../middleware/auth.middleware');

// Register API
router.post('/register', authController.register);

// Login API
router.post('/login', authController.login);

// GET logged-in user profile
router.get('/profile', authenticateToken, authController.getProfile);

// Logout
router.post('/logout', authenticateToken, authController.logout
);

router.post('/forgot-password', authController.forgotPassword);

// Temporary JWT testing route (remove after testing)
router.get('/test-protected', authenticateToken, (req, res) => {

    return res.status(200).json({
        success: true,
        message: 'JWT authentication successful',
        user: req.user
    });

});

module.exports = router;
