
const express = require('express');

const router = express.Router();

const employeeController = require('../controllers/employee.controller');
const authenticateToken = require('../middleware/auth.middleware');

// Apply authentication to all employee routes
router.use(authenticateToken);

// GET all employees
router.get('/', employeeController.getEmployees);

// POST new employee
router.post('/', employeeController.createEmployee);

// UPDATE employee
router.put('/:id', employeeController.updateEmployee);

// DELETE employee
router.delete('/:id', employeeController.deleteEmployee);

module.exports = router;
