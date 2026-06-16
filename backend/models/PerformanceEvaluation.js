const db = require('../config/database');

class PerformanceEvaluation {
  static async create(evaluationData) {
    const { 
      studentId, 
      internshipId, 
      evaluatorId, 
      technicalSkills, 
      communication, 
      teamwork, 
      punctuality, 
      proactiveness, 
      comments 
    } = evaluationData;

    const query = `
      INSERT INTO performance_evaluations 
      (student_id, internship_id, evaluator_id, technical_skills, communication, teamwork, punctuality, proactiveness, comments, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const [result] = await db.query(
      query,
      [studentId, internshipId, evaluatorId, technicalSkills, communication, teamwork, punctuality, proactiveness, comments]
    );
    return { id: result.insertId, ...evaluationData };
  }

  static async findByStudent(studentId) {
    const query = `
      SELECT p.*, u.fullName as studentName, c.fullName as evaluatorName, i.title as internshipTitle
      FROM performance_evaluations p
      JOIN users u ON p.student_id = u.id
      JOIN users c ON p.evaluator_id = c.id
      JOIN internships i ON p.internship_id = i.id
      WHERE p.student_id = ?
      ORDER BY p.created_at DESC
    `;
    
    const [results] = await db.query(query, [studentId]);
    return results;
  }

  static async findByEvaluator(evaluatorId) {
    const query = `
      SELECT p.*, u.fullName as studentName, c.fullName as evaluatorName, i.title as internshipTitle
      FROM performance_evaluations p
      JOIN users u ON p.student_id = u.id
      JOIN users c ON p.evaluator_id = c.id
      JOIN internships i ON p.internship_id = i.id
      WHERE p.evaluator_id = ?
      ORDER BY p.created_at DESC
    `;
    
    const [results] = await db.query(query, [evaluatorId]);
    return results;
  }

  static async findByInternship(internshipId) {
    const query = `
      SELECT p.*, u.fullName as studentName, c.fullName as evaluatorName
      FROM performance_evaluations p
      JOIN users u ON p.student_id = u.id
      JOIN users c ON p.evaluator_id = c.id
      WHERE p.internship_id = ?
      ORDER BY p.created_at DESC
    `;
    
    const [results] = await db.query(query, [internshipId]);
    return results;
  }

  static async findById(evaluationId) {
    const query = `
      SELECT p.*, u.fullName as studentName, c.fullName as evaluatorName, i.title as internshipTitle
      FROM performance_evaluations p
      JOIN users u ON p.student_id = u.id
      JOIN users c ON p.evaluator_id = c.id
      JOIN internships i ON p.internship_id = i.id
      WHERE p.id = ?
    `;
    
    const [results] = await db.query(query, [evaluationId]);
    return results[0];
  }

  static async findByStudentAndInternship(studentId, internshipId) {
    const query = `
      SELECT p.*, u.fullName as studentName, c.fullName as evaluatorName
      FROM performance_evaluations p
      JOIN users u ON p.student_id = u.id
      JOIN users c ON p.evaluator_id = c.id
      WHERE p.student_id = ? AND p.internship_id = ?
    `;
    
    const [results] = await db.query(query, [studentId, internshipId]);
    return results[0] || null;
  }

  static async update(evaluationId, evaluationData) {
    const { 
      technicalSkills, 
      communication, 
      teamwork, 
      punctuality, 
      proactiveness, 
      comments 
    } = evaluationData;

    const query = `
      UPDATE performance_evaluations 
      SET technical_skills = ?, communication = ?, teamwork = ?, punctuality = ?, proactiveness = ?, comments = ?
      WHERE id = ?
    `;
    
    await db.query(
      query,
      [technicalSkills, communication, teamwork, punctuality, proactiveness, comments, evaluationId]
    );
    return { id: evaluationId, ...evaluationData };
  }

  static async getAverageScore(studentId, internshipId = null) {
    let query = `
      SELECT 
        ROUND(AVG(technical_skills), 2) as avgTechnicalSkills,
        ROUND(AVG(communication), 2) as avgCommunication,
        ROUND(AVG(teamwork), 2) as avgTeamwork,
        ROUND(AVG(punctuality), 2) as avgPunctuality,
        ROUND(AVG(proactiveness), 2) as avgProactiveness,
        ROUND((AVG(technical_skills) + AVG(communication) + AVG(teamwork) + AVG(punctuality) + AVG(proactiveness)) / 5, 2) as overallScore,
        COUNT(*) as totalEvaluations
      FROM performance_evaluations
      WHERE student_id = ?
    `;
    
    const params = [studentId];
    
    if (internshipId) {
      query += ' AND internship_id = ?';
      params.push(internshipId);
    }
    
    const [results] = await db.query(query, params);
    return results[0];
  }

  static async getAll() {
    const query = `
      SELECT p.*, u.fullName as studentName, c.fullName as evaluatorName, i.title as internshipTitle
      FROM performance_evaluations p
      JOIN users u ON p.student_id = u.id
      JOIN users c ON p.evaluator_id = c.id
      JOIN internships i ON p.internship_id = i.id
      ORDER BY p.created_at DESC
    `;
    
    const [results] = await db.query(query);
    return results;
  }

  static async delete(evaluationId) {
    const query = 'DELETE FROM performance_evaluations WHERE id = ?';
    await db.query(query, [evaluationId]);
    return { success: true };
  }
}

module.exports = PerformanceEvaluation;
