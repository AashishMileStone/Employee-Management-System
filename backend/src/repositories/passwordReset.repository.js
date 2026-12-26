
const pool = require('../config/database');

// Create a password reset token
const createResetToken = async (userId, tokenHash, expiresAt) => {

    const query = `
        INSERT INTO password_reset_tokens
        (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, expires_at, created_at
    `;

    const values = [userId, tokenHash, expiresAt];

    const result = await pool.query(query, values);

    return result.rows[0];
};

// Find a valid, unused reset token
const findValidResetToken = async (tokenHash) => {

    const query = `
        SELECT id, user_id, expires_at
        FROM password_reset_tokens
        WHERE token_hash = $1
          AND expires_at > NOW()
          AND used_at IS NULL
    `;

    const result = await pool.query(query, [tokenHash]);

    return result.rows[0] || null;
};

// Mark reset token as used
const markTokenAsUsed = async (tokenId) => {

    const query = `
        UPDATE password_reset_tokens
        SET used_at = NOW()
        WHERE id = $1
    `;

    await pool.query(query, [tokenId]);
};

// Invalidate previous reset tokens for a user
const invalidateUserResetTokens = async (userId) => {

    const query = `
        UPDATE password_reset_tokens
        SET used_at = NOW()
        WHERE user_id = $1
          AND used_at IS NULL
    `;

    await pool.query(query, [userId]);
};

module.exports = {
    createResetToken,
    findValidResetToken,
    markTokenAsUsed,
    invalidateUserResetTokens
};
