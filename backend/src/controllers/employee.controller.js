const employeeService = require('../services/employee.service');

// GET all employees
const getEmployees = async (req, res, next) => {

    try {

        const employees = await employeeService.getEmployees();

        res.status(200).json({
            success: true,
            count: employees.length,
            data: employees
        });

    } catch (error) {

        next(error);

    }
};

// POST new employee
const createEmployee = async (req, res, next) => {

    try {

        const employee = await employeeService.addEmployee(req.body);

        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            data: employee
        });

    } catch (error) {

        next(error);

    }
};


// PUT employee
const updateEmployee = async (req, res) => {

    try {

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid employee ID'
            });
        }

        const employee =
            await employeeService.updateEmployee(Number(id), req.body);

        return res.status(200).json({
            success: true,
            message: 'Employee updated successfully',
            data: employee
        });

    } catch (error) {

        console.error('Update Employee Error:', error);

        return res.status(
            error.message === 'Employee not found' ? 404 : 400
        ).json({
            success: false,
            message: error.message
        });

    }
};


// DELETE employee
const deleteEmployee = async (req, res) => {

    try {

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid employee ID'
            });
        }

        await employeeService.deleteEmployee(Number(id));

        return res.status(200).json({
            success: true,
            message: 'Employee deleted successfully'
        });

    } catch (error) {

        console.error('Delete Employee Error:', error);

        return res.status(
            error.message === 'Employee not found' ? 404 : 500
        ).json({
            success: false,
            message: error.message
        });

    }
};


module.exports = {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee
};