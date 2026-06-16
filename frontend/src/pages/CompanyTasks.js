import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import '../styles/tasks.css';

const MOCK_COMPANY_TASKS = [
  { id: 1, title: 'Build Login Page', description: 'Create responsive login page with validation.', internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedTo: 1, assignedToName: 'Alice Johnson', priority: 'high', status: 'completed', dueDate: '2025-06-15' },
  { id: 2, title: 'API Integration', description: 'Connect dashboard to REST API endpoints.', internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedTo: 1, assignedToName: 'Alice Johnson', priority: 'high', status: 'in_progress', dueDate: '2025-07-01' },
  { id: 3, title: 'Write Documentation', description: 'Document API endpoints and project structure.', internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedTo: 2, assignedToName: 'Bob Smith', priority: 'medium', status: 'pending', dueDate: '2025-07-15' }
];
const MOCK_STUDENTS = [
  { id: 1, fullName: 'Alice Johnson', internshipId: 1, internshipTitle: 'Frontend Developer Internship' },
  { id: 2, fullName: 'Bob Smith', internshipId: 1, internshipTitle: 'Frontend Developer Internship' }
];
let mockCompanyTasks = [...MOCK_COMPANY_TASKS];

const CompanyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', internshipId: '', assignedTo: '', priority: 'medium', dueDate: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksRes, statsRes, studentsRes] = await Promise.all([
        axios.get('http://localhost:5001/api/tasks/my-assigned'),
        axios.get('http://localhost:5001/api/tasks/stats/company'),
        axios.get('http://localhost:5001/api/tasks/company-students')
      ]);
      setTasks(tasksRes.data.data || []);
      setStats(statsRes.data.data || { total: 0, pending: 0, inProgress: 0, completed: 0 });
      setStudents(studentsRes.data.data || []);
    } catch {
      setTasks(mockCompanyTasks);
      const p = mockCompanyTasks.filter(t => t.status === 'pending').length;
      const ip = mockCompanyTasks.filter(t => t.status === 'in_progress').length;
      const c = mockCompanyTasks.filter(t => t.status === 'completed').length;
      setStats({ total: mockCompanyTasks.length, pending: p, inProgress: ip, completed: c });
      setStudents(MOCK_STUDENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'assignedTo') {
      const selectedStudent = students.find(s => s.id === parseInt(value));
      if (selectedStudent) {
        setFormData(prev => ({ ...prev, assignedTo: value, internshipId: String(selectedStudent.internshipId) }));
      }
    }
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({ title: '', description: '', internshipId: '', assignedTo: '', priority: 'medium', dueDate: '' });
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({ title: task.title, description: task.description || '', internshipId: String(task.internshipId), assignedTo: String(task.assignedTo), priority: task.priority, dueDate: task.dueDate ? task.dueDate.split('T')[0] : '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.assignedTo || !formData.internshipId) { alert('Please fill in all required fields'); return; }
    try {
      setSubmitting(true);
      if (editingTask) {
        try { await axios.put(`http://localhost:5001/api/tasks/${editingTask.id}`, formData); } catch { mockCompanyTasks = mockCompanyTasks.map(t => t.id === editingTask.id ? { ...t, ...formData } : t); }
      } else {
        try { await axios.post('http://localhost:5001/api/tasks', formData); } catch {
          const student = students.find(s => String(s.id) === String(formData.assignedTo));
          mockCompanyTasks = [...mockCompanyTasks, { id: Date.now(), ...formData, status: 'pending', assignedToName: student?.fullName || 'Student', internshipTitle: student?.internshipTitle || 'Internship' }];
        }
      }
      setShowModal(false);
      await fetchData();
    } finally { setSubmitting(false); }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try { await axios.delete(`http://localhost:5001/api/tasks/${taskId}`); } catch { mockCompanyTasks = mockCompanyTasks.filter(t => t.id !== taskId); }
    await fetchData();
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'in_progress': return 'status-progress';
      case 'completed': return 'status-completed';
      default: return '';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      default: return status;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'in_progress': return '🔄';
      case 'completed': return '✅';
      default: return '📋';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'No due date';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'completed') return false;
    return new Date(dueDate) < new Date();
  };

  // Get unique internships from students list for the form
  const uniqueInternships = students.reduce((acc, s) => {
    if (!acc.find(item => item.id === s.internshipId)) {
      acc.push({ id: s.internshipId, title: s.internshipTitle });
    }
    return acc;
  }, []);

  if (loading) {
    return (
      <div className="tasks-loading">
        <div className="tasks-loading-spinner"></div>
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="tasks-container">
      {/* Header */}
      <div className="tasks-header">
        <div className="tasks-header-content">
          <h1 className="tasks-title">
            <span className="tasks-title-icon">📋</span>
            Task Management
          </h1>
          <p className="tasks-subtitle">Assign and track intern tasks</p>
        </div>
        <button className="tasks-create-btn" onClick={openCreateModal}>
          <span>➕</span> Assign New Task
        </button>
      </div>

      {/* Stats */}
      <div className="tasks-stats-grid">
        <div className="tasks-stat-card stat-total" onClick={() => setFilter('all')}>
          <div className="stat-icon-wrap"><span className="stat-icon">📊</span></div>
          <div className="stat-info">
            <span className="stat-number">{stats.total || 0}</span>
            <span className="stat-label">Total Assigned</span>
          </div>
        </div>
        <div className="tasks-stat-card stat-pending" onClick={() => setFilter('pending')}>
          <div className="stat-icon-wrap"><span className="stat-icon">⏳</span></div>
          <div className="stat-info">
            <span className="stat-number">{stats.pending || 0}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>
        <div className="tasks-stat-card stat-progress" onClick={() => setFilter('in_progress')}>
          <div className="stat-icon-wrap"><span className="stat-icon">🔄</span></div>
          <div className="stat-info">
            <span className="stat-number">{stats.inProgress || 0}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>
        <div className="tasks-stat-card stat-done" onClick={() => setFilter('completed')}>
          <div className="stat-icon-wrap"><span className="stat-icon">✅</span></div>
          <div className="stat-info">
            <span className="stat-number">{stats.completed || 0}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      {stats.total > 0 && (
        <div className="tasks-progress-section">
          <div className="progress-header">
            <span className="progress-title">Completion Rate</span>
            <span className="progress-percent">{Math.round((stats.completed / stats.total) * 100)}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${(stats.completed / stats.total) * 100}%` }}></div>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="tasks-filters">
        {['all', 'pending', 'in_progress', 'completed'].map(f => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? 'filter-active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? '🗂️ All' : f === 'pending' ? '⏳ Pending' : f === 'in_progress' ? '🔄 In Progress' : '✅ Completed'}
            <span className="filter-count">
              {f === 'all' ? tasks.length : tasks.filter(t => t.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="tasks-empty">
          <div className="tasks-empty-icon">📭</div>
          <h3>No tasks found</h3>
          <p>{filter === 'all' ? 'No tasks assigned yet. Click "Assign New Task" to get started.' : `No ${getStatusLabel(filter).toLowerCase()} tasks.`}</p>
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task, index) => (
            <div
              key={task.id}
              className={`task-card ${getStatusClass(task.status)} ${isOverdue(task.dueDate, task.status) ? 'task-overdue' : ''}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="task-card-header">
                <div className="task-meta-left">
                  <span className={`task-priority ${getPriorityClass(task.priority)}`}>
                    {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'} {task.priority}
                  </span>
                  <span className={`task-status-badge ${getStatusClass(task.status)}`}>
                    {getStatusIcon(task.status)} {getStatusLabel(task.status)}
                  </span>
                </div>
                {task.dueDate && (
                  <span className={`task-due ${isOverdue(task.dueDate, task.status) ? 'overdue-text' : ''}`}>
                    📅 {formatDate(task.dueDate)}
                    {isOverdue(task.dueDate, task.status) && <span className="overdue-badge">OVERDUE</span>}
                  </span>
                )}
              </div>

              <h3 className="task-title">{task.title}</h3>
              {task.description && <p className="task-description">{task.description}</p>}

              <div className="task-footer">
                <div className="task-info">
                  <span className="task-internship">💼 {task.internshipTitle}</span>
                  <span className="task-assigned-by">🎓 {task.assignedToName}</span>
                </div>

                <div className="task-actions">
                  {task.status !== 'completed' && (
                    <button className="task-btn btn-edit" onClick={() => openEditModal(task)}>
                      ✏️ Edit
                    </button>
                  )}
                  <button className="task-btn btn-delete" onClick={() => deleteTask(task.id)}>
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="task-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="task-modal" onClick={e => e.stopPropagation()}>
            <div className="task-modal-header">
              <h2>{editingTask ? '✏️ Edit Task' : '➕ Assign New Task'}</h2>
              <button className="task-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="task-form">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the task..."
                  rows={4}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Assign To *</label>
                  <select
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleInputChange}
                    required
                    disabled={!!editingTask}
                  >
                    <option value="">Select student</option>
                    {students.map(s => (
                      <option key={`${s.id}-${s.internshipId}`} value={s.id}>
                        {s.fullName} — {s.internshipTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Internship *</label>
                  <select
                    name="internshipId"
                    value={formData.internshipId}
                    onChange={handleInputChange}
                    required
                    disabled={!!editingTask}
                  >
                    <option value="">Select internship</option>
                    {uniqueInternships.map(i => (
                      <option key={i.id} value={i.id}>
                        {i.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select name="priority" value={formData.priority} onChange={handleInputChange}>
                    <option value="low">🟢 Low</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="high">🔴 High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting ? 'Saving...' : editingTask ? 'Update Task' : 'Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyTasks;
