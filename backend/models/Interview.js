const pool = require('../config/database');

const Interview = {
  // Schedule a new interview
  create: async (data) => {
    const { applicationId, companyId, studentId, internshipId, interviewDate, interviewTime, meetLink, notes } = data;
    const [result] = await pool.query(
      `INSERT INTO interviews (applicationId, companyId, studentId, internshipId, interviewDate, interviewTime, meetLink, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'scheduled')`,
      [applicationId, companyId, studentId, internshipId, interviewDate, interviewTime, meetLink, notes || null]
    );
    return { id: result.insertId, ...data, status: 'scheduled' };
  },

  // Get interview by ID with related info
  findById: async (id) => {
    const [rows] = await pool.query(`
      SELECT iv.*,
        u_student.fullName AS studentName, u_student.email AS studentEmail,
        u_company.fullName AS companyName, u_company.email AS companyEmail,
        i.title AS internshipTitle
      FROM interviews iv
      JOIN users u_student ON iv.studentId = u_student.id
      JOIN users u_company ON iv.companyId = u_company.id
      JOIN internships i ON iv.internshipId = i.id
      WHERE iv.id = ?
    `, [id]);
    return rows[0];
  },

  // Get all interviews for a student
  getByStudentId: async (studentId) => {
    const [rows] = await pool.query(`
      SELECT iv.*,
        u_company.fullName AS companyName,
        i.title AS internshipTitle
      FROM interviews iv
      JOIN users u_company ON iv.companyId = u_company.id
      JOIN internships i ON iv.internshipId = i.id
      WHERE iv.studentId = ?
      ORDER BY iv.interviewDate ASC, iv.interviewTime ASC
    `, [studentId]);
    return rows;
  },

  // Get all interviews scheduled by a company
  getByCompanyId: async (companyId) => {
    const [rows] = await pool.query(`
      SELECT iv.*,
        u_student.fullName AS studentName, u_student.email AS studentEmail,
        i.title AS internshipTitle
      FROM interviews iv
      JOIN users u_student ON iv.studentId = u_student.id
      JOIN internships i ON iv.internshipId = i.id
      WHERE iv.companyId = ?
      ORDER BY iv.interviewDate ASC, iv.interviewTime ASC
    `, [companyId]);
    return rows;
  },

  // Get interviews for a specific application
  getByApplicationId: async (applicationId) => {
    const [rows] = await pool.query(`
      SELECT iv.*,
        u_student.fullName AS studentName, u_student.email AS studentEmail,
        u_company.fullName AS companyName,
        i.title AS internshipTitle
      FROM interviews iv
      JOIN users u_student ON iv.studentId = u_student.id
      JOIN users u_company ON iv.companyId = u_company.id
      JOIN internships i ON iv.internshipId = i.id
      WHERE iv.applicationId = ?
      ORDER BY iv.interviewDate DESC
    `, [applicationId]);
    return rows;
  },

  // Update interview status
  updateStatus: async (id, status) => {
    const [result] = await pool.query(
      'UPDATE interviews SET status = ? WHERE id = ?',
      [status, id]
    );
    return result;
  },

  // Update interview details (reschedule)
  update: async (id, data) => {
    const { interviewDate, interviewTime, meetLink, notes, status } = data;
    const [result] = await pool.query(
      'UPDATE interviews SET interviewDate = ?, interviewTime = ?, meetLink = ?, notes = ?, status = ? WHERE id = ?',
      [interviewDate, interviewTime, meetLink, notes, status || 'scheduled', id]
    );
    return result;
  },

  // Delete interview
  delete: async (id) => {
    const [result] = await pool.query('DELETE FROM interviews WHERE id = ?', [id]);
    return result;
  },

  // Get students available for interview (applied to company's internships)
  getApplicantsForCompany: async (companyId) => {
    const [rows] = await pool.query(`
      SELECT a.id AS applicationId, a.studentId, a.internshipId, a.status AS applicationStatus,
        u.fullName AS studentName, u.email AS studentEmail,
        i.title AS internshipTitle
      FROM applications a
      JOIN users u ON a.studentId = u.id
      JOIN internships i ON a.internshipId = i.id
      WHERE i.companyId = ? AND a.status IN ('pending', 'approved')
      ORDER BY a.createdAt DESC
    `, [companyId]);
    return rows;
  }
};

module.exports = Interview;
