const employeeRepository = require('../repositories/employee.repository');

// GET employees
const getEmployees = async () => {

    return await employeeRepository.getAllEmployees();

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
        salary == null || Number(salary) <= 0) {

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