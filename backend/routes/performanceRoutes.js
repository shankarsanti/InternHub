const express = require('express');
const router = express.Router();
const performanceController = require('../controllers/performanceController');
const { verifyToken } = require('../middleware/auth');

// Create performance evaluation (Company/Admin only)
router.post('/', verifyToken, performanceController.createEvaluation);

// Get all evaluations (admin)
router.get('/all', verifyToken, performanceController.getAllEvaluations);

// Get company students for evaluation dropdown
router.get('/students', verifyToken, performanceController.getCompanyStudents);

// Get evaluations by logged-in evaluator (company)
router.get('/my-evaluations', verifyToken, performanceController.getEvaluationsByEvaluator);

// Get evaluations for a student
router.get('/student/:studentId', verifyToken, performanceController.getEvaluationsByStudent);

// Get evaluations for an internship
router.get('/internship/:internshipId', verifyToken, performanceController.getEvaluationsByInternship);

// Get average score for a student
router.get('/average/:studentId/:internshipId?', verifyToken, performanceController.getAverageScore);

// Get specific evaluation
router.get('/:evaluationId', verifyToken, performanceController.getEvaluationById);

// Update evaluation
router.put('/:evaluationId', verifyToken, performanceController.updateEvaluation);

// Delete evaluation
router.delete('/:evaluationId', verifyToken, performanceController.deleteEvaluation);

module.exports = router;
