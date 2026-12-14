const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/database');

const employeeRoutes = require('./routes/employee.routes');

const app = express();

// Middleware
app.use(cors({
    origin: 'http://localhost:4200'
}));

app.use(express.json());

// Health check API
app.get('/api/health', async (req, res) => {

    try {

        const result = await pool.query('SELECT NOW()');

        res.status(200).json({
            success: true,
            message: 'Backend and database connected successfully',
            databaseTime: result.rows[0].now
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });

    }

});

// Employee APIs
app.use('/api/employees', employeeRoutes);

// Global error handling
app.use((error, req, res, next) => {

    console.error(error);

    res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : error.code === '23505'
                ? 'Employee email already exists'
                : 'Internal server error'
    });

});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Backend running at http://localhost:${PORT}`);

});