const pool = require('../config/database');

class Attendance {
  // Check-in: create attendance record with checkIn time
  static async checkIn(data) {
    const { studentId, internshipId, date, checkIn } = data;
    
    // Check if already checked in today
    const [existing] = await pool.query(
      'SELECT id, checkIn FROM attendance WHERE studentId = ? AND internshipId = ? AND date = ?',
      [studentId, internshipId, date]
    );
    
    if (existing.length > 0 && existing[0].checkIn) {
      throw new Error('Already checked in for today');
    }
    
    if (existing.length > 0) {
      // Update existing record with checkIn
      await pool.query(
        'UPDATE attendance SET checkIn = ?, status = ? WHERE id = ?',
        [checkIn, 'present', existing[0].id]
      );
      return { id: existing[0].id, studentId, internshipId, date, checkIn, status: 'present' };
    }
    
    const [result] = await pool.query(
      'INSERT INTO attendance (studentId, internshipId, date, checkIn, status) VALUES (?, ?, ?, ?, ?)',
      [studentId, internshipId, date, checkIn, 'present']
    );
    return { id: result.insertId, studentId, internshipId, date, checkIn, status: 'present' };
  }

  // Check-out: update record with checkOut and auto-calculate working hours
  static async checkOut(data) {
    const { studentId, internshipId, date, checkOut } = data;
    
    const [existing] = await pool.query(
      'SELECT id, checkIn, checkOut FROM attendance WHERE studentId = ? AND internshipId = ? AND date = ?',
      [studentId, internshipId, date]
    );
    
    if (existing.length === 0 || !existing[0].checkIn) {
      throw new Error('Must check in first');
    }
    
    if (existing[0].checkOut) {
      throw new Error('Already checked out for today');
    }
    
    // Calculate working hours
    const checkInTime = existing[0].checkIn;
    const workingHours = Attendance.calculateWorkingHours(checkInTime, checkOut);
    
    await pool.query(
      'UPDATE attendance SET checkOut = ?, workingHours = ? WHERE id = ?',
      [checkOut, workingHours, existing[0].id]
    );
    
    return { id: existing[0].id, studentId, internshipId, date, checkIn: checkInTime, checkOut, workingHours };
  }

  // Calculate working hours between two TIME strings
  static calculateWorkingHours(checkIn, checkOut) {
    const [inH, inM, inS] = checkIn.split(':').map(Number);
    const [outH, outM, outS] = checkOut.split(':').map(Number);
    const inMinutes = inH * 60 + inM + (inS || 0) / 60;
    const outMinutes = outH * 60 + outM + (outS || 0) / 60;
    const hours = (outMinutes - inMinutes) / 60;
    return Math.max(0, Math.round(hours * 100) / 100);
  }

  // Create attendance record (company/admin marks attendance)
  static async create(data) {
    const { studentId, internshipId, date, status, checkIn, checkOut, remarks } = data;
    let workingHours = null;
    if (checkIn && checkOut) {
      workingHours = Attendance.calculateWorkingHours(checkIn, checkOut);
    }
    
    const [result] = await pool.query(
      `INSERT INTO attendance (studentId, internshipId, date, status, checkIn, checkOut, workingHours, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status), checkIn = VALUES(checkIn), checkOut = VALUES(checkOut), workingHours = VALUES(workingHours), remarks = VALUES(remarks)`,
      [studentId, internshipId, date, status || 'present', checkIn || null, checkOut || null, workingHours, remarks || null]
    );
    return { id: result.insertId, ...data, workingHours };
  }

  // Get today's attendance for a student (across all internships)
  static async getTodayByStudent(studentId, date) {
    const [rows] = await pool.query(`
      SELECT a.*, i.title AS internshipTitle, u.fullName AS companyName
      FROM attendance a
      JOIN internships i ON a.internshipId = i.id
      JOIN users u ON i.companyId = u.id
      WHERE a.studentId = ? AND a.date = ?
    `, [studentId, date]);
    return rows;
  }

  // Get attendance history for a student (all internships or specific)
  static async getHistoryByStudent(studentId, internshipId = null, limit = 30) {
    let query = `
      SELECT a.*, i.title AS internshipTitle
      FROM attendance a
      JOIN internships i ON a.internshipId = i.id
      WHERE a.studentId = ?
    `;
    const params = [studentId];
    
    if (internshipId) {
      query += ' AND a.internshipId = ?';
      params.push(internshipId);
    }
    
    query += ' ORDER BY a.date DESC LIMIT ?';
    params.push(limit);
    
    const [rows] = await pool.query(query, params);
    return rows;
  }

  // Get student's internships (for selector)
  static async getStudentInternships(studentId) {
    const [rows] = await pool.query(`
      SELECT DISTINCT i.id, i.title, u.fullName AS companyName
      FROM applications app
      JOIN internships i ON app.internshipId = i.id
      JOIN users u ON i.companyId = u.id
      WHERE app.studentId = ? AND app.status = 'approved'
    `, [studentId]);
    return rows;
  }

  // Get attendance summary for a student
  static async getSummary(studentId, internshipId) {
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) as totalDays,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as presentDays,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absentDays,
        SUM(CASE WHEN status = 'leave' THEN 1 ELSE 0 END) as leaveDays,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as lateDays,
        ROUND(AVG(workingHours), 2) as avgWorkingHours,
        ROUND(SUM(IFNULL(workingHours, 0)), 2) as totalWorkingHours,
        ROUND(SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) as attendancePercentage
      FROM attendance
      WHERE studentId = ? AND internshipId = ?
    `, [studentId, internshipId]);
    return rows[0];
  }

  // Get all attendance for an internship (company view)
  static async getByInternship(internshipId) {
    const [rows] = await pool.query(`
      SELECT a.*, u.fullName AS studentName, u.email AS studentEmail
      FROM attendance a
      JOIN users u ON a.studentId = u.id
      WHERE a.internshipId = ?
      ORDER BY a.date DESC, u.fullName ASC
    `, [internshipId]);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM attendance WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, data) {
    const { status, checkIn, checkOut, remarks } = data;
    let workingHours = null;
    if (checkIn && checkOut) {
      workingHours = Attendance.calculateWorkingHours(checkIn, checkOut);
    }
    await pool.query(
      'UPDATE attendance SET status = ?, checkIn = ?, checkOut = ?, workingHours = ?, remarks = ? WHERE id = ?',
      [status, checkIn || null, checkOut || null, workingHours, remarks || null, id]
    );
    return { id, ...data, workingHours };
  }

  static async delete(id) {
    await pool.query('DELETE FROM attendance WHERE id = ?', [id]);
    return { success: true };
  }
}

module.exports = Attendance;
