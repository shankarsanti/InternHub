const Task = require('../models/Task');
const pool = require('../config/database');

// Create a new task (company assigns to student)
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      internshipId,
      assignedTo,
      priority,
      dueDate
    } = req.body;

    if (!title || !internshipId || !assignedTo) {
      return res.status(400).json({
        message: 'Missing required fields: title, internshipId, assignedTo'
      });
    }

    // Verify student exists
    const [studentRow] = await pool.query('SELECT id FROM users WHERE id = ? AND role = "student"', [assignedTo]);
    if (studentRow.length === 0) {
      return res.status(400).json({ message: 'Student not found' });
    }

    // Verify internship exists
    const [internRow] = await pool.query('SELECT id FROM internships WHERE id = ?', [internshipId]);
    if (internRow.length === 0) {
      return res.status(400).json({ message: 'Internship not found' });
    }

    const result = await Task.create({
      title,
      description: description || '',
      internshipId,
      assignedTo,
      assignedBy: req.userId,
      priority: priority || 'medium',
      dueDate
    });

    res.status(201).json({
      message: 'Task created successfully',
      data: { id: result.insertId, ...req.body, assignedBy: req.userId, status: 'pending' }
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      message: 'Error creating task',
      error: error.message
    });
  }
};

// Get task by ID
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task retrieved successfully',
      data: task
    });
  } catch (error) {
    console.error('Error retrieving task:', error);
    res.status(500).json({
      message: 'Error retrieving task',
      error: error.message
    });
  }
};

// Get tasks for logged-in student
const getStudentTasks = async (req, res) => {
  try {
    const studentId = req.params.studentId || req.userId;
    const tasks = await Task.getByStudentId(studentId);

    res.status(200).json({
      message: 'Student tasks retrieved successfully',
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    console.error('Error retrieving student tasks:', error);
    res.status(500).json({
      message: 'Error retrieving student tasks',
      error: error.message
    });
  }
};

// Get tasks assigned by a company
const getCompanyTasks = async (req, res) => {
  try {
    const companyId = req.params.companyId || req.userId;
    const tasks = await Task.getByCompanyId(companyId);

    res.status(200).json({
      message: 'Company tasks retrieved successfully',
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    console.error('Error retrieving company tasks:', error);
    res.status(500).json({
      message: 'Error retrieving company tasks',
      error: error.message
    });
  }
};

// Get tasks by internship
const getInternshipTasks = async (req, res) => {
  try {
    const { internshipId } = req.params;
    const tasks = await Task.getByInternshipId(internshipId);

    res.status(200).json({
      message: 'Internship tasks retrieved successfully',
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    console.error('Error retrieving internship tasks:', error);
    res.status(500).json({
      message: 'Error retrieving internship tasks',
      error: error.message
    });
  }
};

// Update task status (student updates)
const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Valid statuses are: ${validStatuses.join(', ')}`
      });
    }

    // Verify the task exists
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const result = await Task.updateStatus(id, status);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task status updated successfully',
      data: { id, status }
    });
  } catch (error) {
    console.error('Error updating task status:', error);
    res.status(500).json({
      message: 'Error updating task status',
      error: error.message
    });
  }
};

// Update task details (company edits)
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, dueDate, status } = req.body;

    const result = await Task.update(id, { title, description, priority, dueDate, status });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task updated successfully',
      data: result
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      message: 'Error updating task',
      error: error.message
    });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Task.delete(id);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      message: 'Error deleting task',
      error: error.message
    });
  }
};

// Get all tasks (admin)
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.getAll();
    res.status(200).json({
      message: 'All tasks retrieved successfully',
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    console.error('Error retrieving all tasks:', error);
    res.status(500).json({
      message: 'Error retrieving tasks',
      error: error.message
    });
  }
};

// Get task statistics
const getTaskStats = async (req, res) => {
  try {
    const { role } = req.params;
    let stats;

    if (role === 'student') {
      stats = await Task.getStudentStats(req.userId);
    } else if (role === 'company') {
      stats = await Task.getCompanyStats(req.userId);
    } else {
      // Admin - get all stats
      const [rows] = await pool.query(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as inProgress,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
        FROM tasks
      `);
      stats = rows[0];
    }

    res.status(200).json({
      message: 'Task statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Error retrieving task stats:', error);
    res.status(500).json({
      message: 'Error retrieving task statistics',
      error: error.message
    });
  }
};

// Get students for a company (to assign tasks)
const getCompanyStudents = async (req, res) => {
  try {
    const companyId = req.userId;

    // Get students who have approved applications for this company's internships
    const query = `
      SELECT DISTINCT u.id, u.fullName, u.email, i.title as internshipTitle, i.id as internshipId
      FROM users u
      JOIN applications a ON u.id = a.studentId
      JOIN internships i ON a.internshipId = i.id
      WHERE i.companyId = ? AND a.status = 'approved' AND u.role = 'student'
      ORDER BY u.fullName
    `;

    const [rows] = await pool.query(query, [companyId]);

    res.status(200).json({
      message: 'Company students retrieved successfully',
      data: rows
    });
  } catch (error) {
    console.error('Error retrieving company students:', error);
    res.status(500).json({
      message: 'Error retrieving company students',
      error: error.message
    });
  }
};

module.exports = {
  createTask,
  getTaskById,
  getStudentTasks,
  getCompanyTasks,
  getInternshipTasks,
  updateTaskStatus,
  updateTask,
  deleteTask,
  getAllTasks,
  getTaskStats,
  getCompanyStudents
};
