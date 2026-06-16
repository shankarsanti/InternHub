const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');
const { verifyToken, checkRole } = require('../middleware/auth');

// All routes require authentication
router.use(verifyToken);

// Get my interviews (student or company)
router.get('/', interviewController.getMyInterviews);

// Get applicants for scheduling (company only)
router.get('/applicants', checkRole(['company']), interviewController.getApplicants);

// Get interview by ID
router.get('/:id', interviewController.getById);

// Schedule interview (company only)
router.post('/', checkRole(['company']), interviewController.schedule);

// Update interview (reschedule)
router.put('/:id', checkRole(['company']), interviewController.update);

// Update status only
router.patch('/:id/status', interviewController.updateStatus);

// Delete interview
router.delete('/:id', checkRole(['company']), interviewController.delete);

module.exports = router;
