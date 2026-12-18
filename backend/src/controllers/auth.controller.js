
const authService = require('../services/auth.service');

const register = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        // Basic validation
        if (!name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            });

        }

        if (password.length < 8) {

            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });

        }

        const user = await authService.registerUser({
            name,
            email,
            password
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: user
        });

    } catch (error) {

        return res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Internal server error'
        });

    }

};

// LOGIN
const login = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const result = await authService.loginUser({
            email,
            password
        });

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: result
        });

    } catch (error) {

        return res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Internal server error'
        });

    }
};


// GET PROFILE
const getProfile = async (req, res) => {

    try {

        // Get authenticated user ID from middleware
        const userId = req.user.id;

        const user = await authService.getUserProfile(userId);

        return res.status(200).json({
            success: true,
            message: 'Profile fetched successfully',
            data: user
        });

    } catch (error) {

        return res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Internal server error'
        });

    }

};

// LOGOUT
const logout = async (req, res) => {

    try {

        await authService.logoutUser(
            req.token,
            req.tokenExpiresAt
        );

        return res.status(200).json({
            success: true,
            message: 'Logout successful'
        });

    } catch (error) {

        console.error('Logout error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to logout'
        });

    }

};

module.exports = {
    register,
    login,
    getProfile,
    logout
};
