const pool = require('../config/database');

// Keep employee IDs contiguous after writes that can change the number of rows.
// IDs are temporarily made negative so the primary-key constraint cannot clash
// while the rows are assigned their new sequential values.
const renumberEmployees = async (client) => {
    await client.query(`
        UPDATE employees
        SET id = -id
    `);

    await client.query(`
        WITH numbered_employees AS (
            SELECT id AS old_id,
                   ROW_NUMBER() OVER (ORDER BY id DESC) AS new_id
            FROM employees
        )
        UPDATE employees AS employee
        SET id = numbered_employees.new_id
        FROM numbered_employees
        WHERE employee.id = numbered_employees.old_id
    `);
};

// Explicit IDs do not advance a serial/identity sequence automatically.
// Synchronize it so future database-level inserts also continue at max(id) + 1.
const syncEmployeeIdSequence = async (client) => {
    const sequenceResult = await client.query(`
        SELECT pg_get_serial_sequence('employees', 'id') AS sequence_name
    `);

    const sequenceName = sequenceResult.rows[0].sequence_name;

    if (!sequenceName) {
        return;
    }

    await client.query(`
        SELECT setval(
            $1::regclass,
            COALESCE((SELECT MAX(id) FROM employees), 1),
            EXISTS (SELECT 1 FROM employees)
        )
    `, [sequenceName]);
};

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

    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        await client.query('LOCK TABLE employees IN EXCLUSIVE MODE');

        // Normalize any existing gaps before assigning the next ID.
        await renumberEmployees(client);

        const query = `
            INSERT INTO employees
            (id, name, email, department, salary, gender)
            VALUES (
                COALESCE((SELECT MAX(id) FROM employees), 0) + 1,
                $1, $2, $3, $4, $5
            )
            RETURNING *
        `;

        const values = [name, email, department, salary, gender];

        const result = await client.query(query, values);

        await syncEmployeeIdSequence(client);
        await client.query('COMMIT');

        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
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

    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        await client.query('LOCK TABLE employees IN EXCLUSIVE MODE');

        const query = `
            DELETE FROM employees
            WHERE id = $1
            RETURNING *;
        `;

        const result = await client.query(query, [id]);

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        await renumberEmployees(client);
        await syncEmployeeIdSequence(client);
        await client.query('COMMIT');

        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

module.exports = {
    getAllEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee
};
