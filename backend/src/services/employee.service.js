const employeeRepository = require('../repositories/employee.repository');


// GET employees with pagination and search
const getEmployees = async (page = 1, limit = 10, search = '') => {

    // Validate page
    page = Number(page);
    limit = Number(limit);

    if (!Number.isInteger(page) || page < 1) {
        const error = new Error('Page must be a positive integer');
        error.statusCode = 400;
        throw error;
    }

    // Validate limit
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        const error = new Error('Limit must be between 1 and 100');
        error.statusCode = 400;
        throw error;
    }

    // Validate search
    if (typeof search !== 'string') {
        const error = new Error('Search must be a string');
        error.statusCode = 400;
        throw error;
    }

    // Call repository
    return await employeeRepository.getAllEmployees(
        page,
        limit,
        search.trim()
    );

};


// POST employee
const addEmployee = async (employee) => {

    const { name, email, department, salary, gender } = employee;

    // Basic validation
    if (!name || !email || !department || salary == null || !gender) {

        const error = new Error('All fields are required');
        error.statusCode = 400;

        throw error;
    }

    if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {

        const error = new Error('Salary must be a valid non-negative number');
        error.statusCode = 400;

        throw error;
    }

    return await employeeRepository.createEmployee({
        name: name.trim(),
        email: email.trim(),
        department: department.trim(),
        salary: Number(salary),
        gender: gender.trim()
    });

};


// UPDATE employee
const updateEmployee = async (id, employee) => {

    const { name, email, department, salary, gender } = employee;

    if (!name || !email || !department ||
        salary == null || Number(salary) < 0) {

        throw new Error('All employee fields are required');

    }

    const updatedEmployee =
        await employeeRepository.updateEmployee(id, employee);

    if (!updatedEmployee) {
        throw new Error('Employee not found');
    }

    return updatedEmployee;
};


// DELETE employee
const deleteEmployee = async (id) => {

    const deletedEmployee =
        await employeeRepository.deleteEmployee(id);

    if (!deletedEmployee) {
        throw new Error('Employee not found');
    }

    return deletedEmployee;
};


module.exports = {
    getEmployees,
    addEmployee,
    updateEmployee,
    deleteEmployee
};