const PerformanceEvaluation = require('../models/PerformanceEvaluation');
const pool = require('../config/database');

exports.createEvaluation = async (req, res) => {
  try {
    const {
      studentId,
      internshipId,
      technicalSkills,
      communication,
      teamwork,
      punctuality,
      proactiveness,
      comments
    } = req.body;

    const evaluatorId = req.userId;

    if (!studentId || !internshipId) {
      return res.status(400).json({ message: 'Student ID and Internship ID are required' });
    }

    // Validate scores (should be between 1-5)
    const scores = [technicalSkills, communication, teamwork, punctuality, proactiveness];
    if (scores.some(score => score < 1 || score > 5)) {
      return res.status(400).json({ message: 'All scores must be between 1 and 5' });
    }

    const evaluation = await PerformanceEvaluation.create({
      studentId,
      internshipId,
      evaluatorId,
      technicalSkills,
      communication,
      teamwork,
      punctuality,
      proactiveness,
      comments
    });

    res.status(201).json({
      message: 'Performance evaluation created successfully',
      data: evaluation
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating performance evaluation', error: error.message });
  }
};

exports.getEvaluationsByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    const evaluations = await PerformanceEvaluation.findByStudent(studentId);

    res.status(200).json({
      message: 'Performance evaluations retrieved successfully',
      data: evaluations
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving performance evaluations', error: error.message });
  }
};

exports.getEvaluationsByEvaluator = async (req, res) => {
  try {
    const evaluatorId = req.userId;
    const evaluations = await PerformanceEvaluation.findByEvaluator(evaluatorId);

    res.status(200).json({
      message: 'Performance evaluations retrieved successfully',
      data: evaluations
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving performance evaluations', error: error.message });
  }
};

exports.getAllEvaluations = async (req, res) => {
  try {
    const evaluations = await PerformanceEvaluation.getAll();

    res.status(200).json({
      message: 'All performance evaluations retrieved successfully',
      data: evaluations
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving performance evaluations', error: error.message });
  }
};

exports.getEvaluationsByInternship = async (req, res) => {
  try {
    const { internshipId } = req.params;

    const evaluations = await PerformanceEvaluation.findByInternship(internshipId);

    res.status(200).json({
      message: 'Performance evaluations retrieved successfully',
      data: evaluations
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving performance evaluations', error: error.message });
  }
};

exports.getEvaluationById = async (req, res) => {
  try {
    const { evaluationId } = req.params;

    const evaluation = await PerformanceEvaluation.findById(evaluationId);

    if (!evaluation) {
      return res.status(404).json({ message: 'Performance evaluation not found' });
    }

    res.status(200).json({
      message: 'Performance evaluation retrieved successfully',
      data: evaluation
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving performance evaluation', error: error.message });
  }
};

exports.updateEvaluation = async (req, res) => {
  try {
    const { evaluationId } = req.params;
    const {
      technicalSkills,
      communication,
      teamwork,
      punctuality,
      proactiveness,
      comments
    } = req.body;

    // Validate scores (should be between 1-5)
    const scores = [technicalSkills, communication, teamwork, punctuality, proactiveness];
    if (scores.some(score => score < 1 || score > 5)) {
      return res.status(400).json({ message: 'All scores must be between 1 and 5' });
    }

    const evaluation = await PerformanceEvaluation.update(evaluationId, {
      technicalSkills,
      communication,
      teamwork,
      punctuality,
      proactiveness,
      comments
    });

    res.status(200).json({
      message: 'Performance evaluation updated successfully',
      data: evaluation
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating performance evaluation', error: error.message });
  }
};

exports.getAverageScore = async (req, res) => {
  try {
    const { studentId, internshipId } = req.params;

    const averageScore = await PerformanceEvaluation.getAverageScore(
      studentId,
      internshipId || null
    );

    res.status(200).json({
      message: 'Average performance score retrieved successfully',
      data: averageScore
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving average score', error: error.message });
  }
};

exports.deleteEvaluation = async (req, res) => {
  try {
    const { evaluationId } = req.params;

    await PerformanceEvaluation.delete(evaluationId);

    res.status(200).json({ message: 'Performance evaluation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting performance evaluation', error: error.message });
  }
};

// Get students for evaluation (approved interns)
exports.getCompanyStudents = async (req, res) => {
  try {
    const companyId = req.userId;
    const query = `
      SELECT DISTINCT u.id, u.fullName, u.email, i.title as internshipTitle, i.id as internshipId
      FROM users u
      JOIN applications a ON u.id = a.studentId
      JOIN internships i ON a.internshipId = i.id
      WHERE i.companyId = ? AND a.status = 'approved' AND u.role = 'student'
      ORDER BY u.fullName
    `;
    const [rows] = await pool.query(query, [companyId]);
    res.status(200).json({ message: 'Students retrieved successfully', data: rows });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving students', error: error.message });
  }
};
