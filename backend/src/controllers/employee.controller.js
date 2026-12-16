const employeeService = require('../services/employee.service');


// GET employees with pagination and search
const getEmployees = async (req, res, next) => {

    try {

        // Read query parameters from URL
        const {
            page = 1,
            limit = 10,
            search = ''
        } = req.query;

        // Call service layer
        const result = await employeeService.getEmployees(
            page,
            limit,
            search
        );

        // Send response
        res.status(200).json({
            success: true,
            count: result.employees.length,
            totalRecords: result.totalRecords,
            currentPage: result.currentPage,
            totalPages: result.totalPages,
            data: result.employees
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