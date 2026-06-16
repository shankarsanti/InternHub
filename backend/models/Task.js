const pool = require('../config/database');

const Task = {
  // Create a new task (company assigns to student)
  create: async (data) => {
    const {
      title,
      description,
      internshipId,
      assignedTo,
      assignedBy,
      priority,
      dueDate
    } = data;

    const query = `
      INSERT INTO tasks 
      (title, description, internshipId, assignedTo, assignedBy, priority, dueDate, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())
    `;

    const [result] = await pool.query(query, [
      title,
      description,
      internshipId,
      assignedTo,
      assignedBy,
      priority || 'medium',
      dueDate
    ]);

    return result;
  },

  // Get task by ID
  findById: async (id) => {
    const query = `
      SELECT t.*, 
             u1.fullName as assignedToName,
             u2.fullName as assignedByName,
             i.title as internshipTitle
      FROM tasks t
      JOIN users u1 ON t.assignedTo = u1.id
      JOIN users u2 ON t.assignedBy = u2.id
      JOIN internships i ON t.internshipId = i.id
      WHERE t.id = ?
    `;

    const [rows] = await pool.query(query, [id]);
    return rows[0];
  },

  // Get all tasks assigned to a student
  getByStudentId: async (studentId) => {
    const query = `
      SELECT t.*, 
             u.fullName as assignedByName,
             i.title as internshipTitle
      FROM tasks t
      JOIN users u ON t.assignedBy = u.id
      JOIN internships i ON t.internshipId = i.id
      WHERE t.assignedTo = ?
      ORDER BY 
        CASE t.status
          WHEN 'in_progress' THEN 1
          WHEN 'pending' THEN 2
          WHEN 'completed' THEN 3
        END,
        CASE t.priority
          WHEN 'high' THEN 1
          WHEN 'medium' THEN 2
          WHEN 'low' THEN 3
        END,
        t.dueDate ASC
    `;

    const [rows] = await pool.query(query, [studentId]);
    return rows;
  },

  // Get all tasks assigned by a company user
  getByCompanyId: async (companyId) => {
    const query = `
      SELECT t.*, 
             u.fullName as assignedToName,
             i.title as internshipTitle
      FROM tasks t
      JOIN users u ON t.assignedTo = u.id
      JOIN internships i ON t.internshipId = i.id
      WHERE t.assignedBy = ?
      ORDER BY t.createdAt DESC
    `;

    const [rows] = await pool.query(query, [companyId]);
    return rows;
  },

  // Get tasks by internship
  getByInternshipId: async (internshipId) => {
    const query = `
      SELECT t.*, 
             u1.fullName as assignedToName,
             u2.fullName as assignedByName
      FROM tasks t
      JOIN users u1 ON t.assignedTo = u1.id
      JOIN users u2 ON t.assignedBy = u2.id
      WHERE t.internshipId = ?
      ORDER BY t.createdAt DESC
    `;

    const [rows] = await pool.query(query, [internshipId]);
    return rows;
  },

  // Update task status (student updates: pending -> in_progress -> completed)
  updateStatus: async (id, status) => {
    const query = `
      UPDATE tasks SET status = ?, updatedAt = NOW() WHERE id = ?
    `;

    const [result] = await pool.query(query, [status, id]);
    return result;
  },

  // Update task details (company edits)
  update: async (id, data) => {
    const { title, description, priority, dueDate, status } = data;
    let query = 'UPDATE tasks SET ';
    const params = [];
    const updates = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (priority !== undefined) {
      updates.push('priority = ?');
      params.push(priority);
    }
    if (dueDate !== undefined) {
      updates.push('dueDate = ?');
      params.push(dueDate);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }

    updates.push('updatedAt = NOW()');
    query += updates.join(', ') + ' WHERE id = ?';
    params.push(id);

    const [result] = await pool.query(query, params);
    return result;
  },

  // Delete task
  delete: async (id) => {
    const query = 'DELETE FROM tasks WHERE id = ?';
    const [result] = await pool.query(query, [id]);
    return result;
  },

  // Get all tasks (admin view)
  getAll: async () => {
    const query = `
      SELECT t.*, 
             u1.fullName as assignedToName, 
             u2.fullName as assignedByName,
             i.title as internshipTitle
      FROM tasks t
      JOIN users u1 ON t.assignedTo = u1.id
      JOIN users u2 ON t.assignedBy = u2.id
      JOIN internships i ON t.internshipId = i.id
      ORDER BY t.createdAt DESC
    `;
    const [rows] = await pool.query(query);
    return rows;
  },

  // Get task statistics for a student
  getStudentStats: async (studentId) => {
    const query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM tasks
      WHERE assignedTo = ?
    `;
    const [rows] = await pool.query(query, [studentId]);
    return rows[0];
  },

  // Get task statistics for a company
  getCompanyStats: async (companyId) => {
    const query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM tasks
      WHERE assignedBy = ?
    `;
    const [rows] = await pool.query(query, [companyId]);
    return rows[0];
  }
};

module.exports = Task;
