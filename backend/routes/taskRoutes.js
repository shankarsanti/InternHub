const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { verifyToken, checkRole } = require('../middleware/auth');

// Create a new task (company assigns)
router.post('/', verifyToken, checkRole(['company']), taskController.createTask);

// Get all tasks (admin)
router.get('/', verifyToken, taskController.getAllTasks);

// Get company students (for task assignment dropdown)
router.get('/company-students', verifyToken, checkRole(['company']), taskController.getCompanyStudents);

// Get task statistics
router.get('/stats/:role', verifyToken, taskController.getTaskStats);

// Get tasks for a student
router.get('/student/:studentId', verifyToken, taskController.getStudentTasks);

// Get tasks for logged-in student
router.get('/my-tasks', verifyToken, taskController.getStudentTasks);

// Get tasks assigned by company
router.get('/company/:companyId', verifyToken, taskController.getCompanyTasks);

// Get tasks for logged-in company
router.get('/my-assigned', verifyToken, taskController.getCompanyTasks);

// Get tasks by internship
router.get('/internship/:internshipId', verifyToken, taskController.getInternshipTasks);

// Get task by ID
router.get('/:id', verifyToken, taskController.getTaskById);

// Update task status (student updates)
router.patch('/:id/status', verifyToken, taskController.updateTaskStatus);

// Update task details (company edits)
router.put('/:id', verifyToken, taskController.updateTask);

// Delete task
router.delete('/:id', verifyToken, taskController.deleteTask);

module.exports = router;
