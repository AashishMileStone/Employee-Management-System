
const pool = require('../config/database');

// Add token to blacklist
const blacklistToken = async (tokenHash, expiresAt) => {

    const query = `
        INSERT INTO blacklisted_tokens (token, expires_at)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
        RETURNING id
    `;

    const result = await pool.query(query, [
        tokenHash,
        expiresAt
    ]);

    return result.rows[0];

};

// Check whether token is blacklisted
const isTokenBlacklisted = async (tokenHash) => {

    const query = `
        SELECT id
        FROM blacklisted_tokens
        WHERE token = $1
        LIMIT 1
    `;

    const result = await pool.query(query, [tokenHash]);

    return result.rows.length > 0;

};

module.exports = {
    blacklistToken,
    isTokenBlacklisted
};
