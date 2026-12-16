const pool = require('../config/database');

// GET employees with pagination and search
const getAllEmployees = async (page = 1, limit = 10, search = '') => {

    const offset = (page - 1) * limit;
    const searchTerm = search.trim();
    const searchValue = `%${searchTerm}%`;

    // Query 1: Get total matching employee count
    const countQuery = `
        SELECT COUNT(*) AS total
        FROM employees
        WHERE
            (
                department ILIKE $2
                OR gender ILIKE $2
            )
            OR (
                NOT EXISTS (
                    SELECT 1
                    FROM employees AS exact_match
                    WHERE exact_match.department ILIKE $2
                       OR exact_match.gender ILIKE $2
                )
                AND (
                    name ILIKE $1
                    OR email ILIKE $1
                    OR CAST(salary AS TEXT) ILIKE $1
                    OR department ILIKE $1
                    OR gender ILIKE $1
                )
            )
    `;

    // Query 2: Get employees for the requested page
    const employeesQuery = `
        SELECT *
        FROM employees
        WHERE
            (
                department ILIKE $2
                OR gender ILIKE $2
            )
            OR (
                NOT EXISTS (
                    SELECT 1
                    FROM employees AS exact_match
                    WHERE exact_match.department ILIKE $2
                       OR exact_match.gender ILIKE $2
                )
                AND (
                    name ILIKE $1
                    OR email ILIKE $1
                    OR CAST(salary AS TEXT) ILIKE $1
                    OR department ILIKE $1
                    OR gender ILIKE $1
                )
            )
        ORDER BY id ASC
        LIMIT $3 OFFSET $4
    `;

    // Execute both queries
    const [countResult, employeesResult] = await Promise.all([
        pool.query(countQuery, [searchValue, searchTerm]),
        pool.query(employeesQuery, [searchValue, searchTerm, limit, offset])
    ]);

    const totalRecords = Number(countResult.rows[0].total);

    return {
        employees: employeesResult.rows,
        totalRecords,
        currentPage: page,
        totalPages: Math.ceil(totalRecords / limit)
    };
};


// POST new employee
const createEmployee = async (employee) => {

    const { name, email, department, salary, gender } = employee;

    const query = `
        INSERT INTO employees
        (name, email, department, salary, gender)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `;

    const values = [name, email, department, salary, gender];

    const result = await pool.query(query, values);

    return result.rows[0];
};

// UPDATE employee
const updateEmployee = async (id, employee) => {

    const { name, email, department, salary, gender } = employee;

    const query = `
        UPDATE employees
        SET
            name = $1,
            email = $2,
            department = $3,
            salary = $4,
            gender = $5
        WHERE id = $6
        RETURNING *;
    `;

    const values = [name, email, department, salary, gender, id];

    const result = await pool.query(query, values);

    return result.rows[0] || null;
};


// DELETE employee
const deleteEmployee = async (id) => {

    const query = `
        DELETE FROM employees
        WHERE id = $1
        RETURNING *;
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;
};

module.exports = {
    getAllEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee
};
