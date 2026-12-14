const pool = require('../config/database');

// GET all employees
const getAllEmployees = async () => {

    const query = `
        SELECT *
        FROM employees
        ORDER BY id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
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