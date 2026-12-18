
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const tokenRepository = require('../repositories/token.repository');
const userRepository = require('../repositories/user.repository');

const registerUser = async (userData) => {

    const { name, email, password } = userData;

    // Check whether email already exists
    const existingUser = await userRepository.findUserByEmail(email);

    if (existingUser) {

        const error = new Error('Email already registered');
        error.status = 409;

        throw error;

    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Save user
    const newUser = await userRepository.createUser(
        name,
        email,
        hashedPassword
    );

    return newUser;

};

// LOGIN USER
const loginUser = async (userData) => {

    const { email, password } = userData;

    // Find user by email
    const user = await userRepository.findUserByEmail(email);

    if (!user) {
        const error = new Error('Invalid email or password');
        error.status = 401;
        throw error;
    }

    // Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        const error = new Error('Invalid email or password');
        error.status = 401;
        throw error;
    }

    // Generate JWT token
    const token = jwt.sign(
        {
            sub: String(user.id),
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1h'
        }
    );

    // Return token and safe user details
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at
        }
    };
};


// GET USER PROFILE
const getUserProfile = async (userId) => {

    const user = await userRepository.findUserById(userId);

    if (!user) {

        const error = new Error('User not found');
        error.status = 404;

        throw error;

    }

    return user;

};


// LOGOUT USER
const logoutUser = async (token, expiresAt) => {

    // Generate SHA-256 hash of JWT
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    // Save token hash in blacklist
    await tokenRepository.blacklistToken(
        tokenHash,
        expiresAt
    );

    return true;
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    logoutUser
};
