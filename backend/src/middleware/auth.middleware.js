
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const tokenRepository = require('../repositories/token.repository');

const authenticateToken = async (req, res, next) => {

    try {

        // 1. Get Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access token is required'
            });
        }

        // 2. Extract token
        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authorization header'
            });
        }

        // 3. Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // 4. Generate token hash
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // 5. Check blacklist
        const isBlacklisted =
            await tokenRepository.isTokenBlacklisted(tokenHash);

        if (isBlacklisted) {
            return res.status(401).json({
                success: false,
                message: 'Token has been logged out'
            });
        }

        // 6. Attach authenticated user and token
        req.user = {
            id: decoded.sub,
            email: decoded.email
        };

        req.token = token;
        req.tokenExpiresAt = new Date(decoded.exp * 1000);

        // 7. Continue request
        next();

    } catch (error) {

        if (error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError') {

            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });

        }

        console.error('Authentication middleware error:', error);

        return res.status(500).json({
            success: false,
            message: 'Authentication service error'
        });

    }

};

module.exports = authenticateToken;
