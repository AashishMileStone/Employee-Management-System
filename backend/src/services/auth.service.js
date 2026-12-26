
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const passwordResetRepository = require('../repositories/passwordReset.repository');
const emailService = require('./email.service');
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

const forgotPassword = async (email) => {

    // Always return the same message, whether the account exists or not.
    const genericMessage =
        'If an account exists with this email, a password reset link will be sent.';

    // 1. Find the user by email
    const user = await userRepository.findUserByEmail(email);

    if (!user) {
        return { message: genericMessage };
    }

    // 2. Generate a cryptographically secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // 3. Hash the token before storing it in PostgreSQL
    const tokenHash = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // 4. Set token expiry to 15 minutes
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // 5. Invalidate any previous unused reset tokens
    await passwordResetRepository.invalidateUserResetTokens(user.id);

    // 6. Store the hashed token
    const savedToken = await passwordResetRepository.createResetToken(
        user.id,
        tokenHash,
        expiresAt
    );

    // 7. Create the Angular reset-password URL
    const resetLink =
        `${process.env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(resetToken)}`;

    // 8. Send reset email
    try {

        await emailService.sendPasswordResetEmail(
            user.email,
            resetLink
        );

    } catch (error) {

        // Invalidate the token if email delivery fails
        await passwordResetRepository.markTokenAsUsed(savedToken.id);

        console.error('Password reset email could not be sent:', error.message);
    }

    return { message: genericMessage };
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    logoutUser,
    forgotPassword
};
