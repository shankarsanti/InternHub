import React, { useState, useEffect, useCallback } from 'react';
import '../styles/tasks.css';

// Mock task data
const MOCK_TASKS = [
  {
    id: 1, title: 'Build Login Page UI', description: 'Create a responsive login page with form validation and error handling.',
    internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedBy: 101, assignedByName: 'Tech Corp',
    priority: 'high', status: 'completed', dueDate: '2025-06-15'
  },
  {
    id: 2, title: 'API Integration for Dashboard', description: 'Connect dashboard components to REST API endpoints using Axios.',
    internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedBy: 101, assignedByName: 'Tech Corp',
    priority: 'high', status: 'in_progress', dueDate: '2025-07-01'
  },
  {
    id: 3, title: 'Write Unit Tests', description: 'Write Jest and React Testing Library tests for key components.',
    internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedBy: 101, assignedByName: 'Tech Corp',
    priority: 'medium', status: 'pending', dueDate: '2025-07-15'
  },
  {
    id: 4, title: 'Deploy to Production', description: 'Set up CI/CD pipeline and deploy the application to production server.',
    internshipId: 1, internshipTitle: 'Frontend Developer Internship', assignedBy: 101, assignedByName: 'Tech Corp',
    priority: 'low', status: 'pending', dueDate: '2025-08-01'
  },
  {
    id: 5, title: 'Database Schema Design', description: 'Design normalized database schema for the internship management system.',
    internshipId: 3, internshipTitle: 'Backend Developer Internship', assignedBy: 101, assignedByName: 'Tech Corp',
    priority: 'high', status: 'completed', dueDate: '2025-05-20'
  }
];

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      // Try backend first
      const axios = (await import('axios')).default;
      const response = await axios.get('http://localhost:5001/api/tasks/my-tasks');
      setTasks(response.data.data || []);
      const statsRes = await axios.get('http://localhost:5001/api/tasks/stats/student');
      setStats(statsRes.data.data || { total: 0, pending: 0, inProgress: 0, completed: 0 });
    } catch (error) {
      console.warn('Using mock task data');
      setTasks(MOCK_TASKS);
      const pending = MOCK_TASKS.filter(t => t.status === 'pending').length;
      const inProgress = MOCK_TASKS.filter(t => t.status === 'in_progress').length;
      const completed = MOCK_TASKS.filter(t => t.status === 'completed').length;
      setStats({ total: MOCK_TASKS.length, pending, inProgress, completed });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const updateStatus = async (taskId, newStatus) => {
    try {
      setUpdatingId(taskId);
      try {
        const axios = (await import('axios')).default;
        await axios.patch(`http://localhost:5001/api/tasks/${taskId}/status`, { status: newStatus });
        await fetchTasks();
      } catch {
        // Mock update
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        setStats(prev => {
          const updated = { ...prev };
          const task = tasks.find(t => t.id === taskId);
          if (task) {
            if (task.status === 'pending') updated.pending--;
            if (task.status === 'in_progress') updated.inProgress--;
            if (task.status === 'completed') updated.completed--;
            if (newStatus === 'pending') updated.pending++;
            if (newStatus === 'in_progress') updated.inProgress++;
            if (newStatus === 'completed') updated.completed++;
          }
          return updated;
        });
      }
    } finally {
      setUpdatingId(null);
    }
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

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const formatDate = (date) => {
    if (!date) return 'No due date';
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="tasks-loading">
        <div className="tasks-loading-spinner"></div>
        <p>Loading your tasks...</p>
      </div>
    );
  }

  return (
    <div className="tasks-container">
      <div className="tasks-header">
        <div className="tasks-header-content">
          <h1 className="tasks-title"><span className="tasks-title-icon">📋</span>My Tasks</h1>
          <p className="tasks-subtitle">Track and manage your assigned tasks</p>
        </div>
      </div>

      <div className="tasks-stats-grid">
        <div className="tasks-stat-card stat-total" onClick={() => setFilter('all')}>
          <div className="stat-icon-wrap"><span className="stat-icon">📊</span></div>
          <div className="stat-info"><span className="stat-number">{stats.total || 0}</span><span className="stat-label">Total Tasks</span></div>
        </div>
        <div className="tasks-stat-card stat-pending" onClick={() => setFilter('pending')}>
          <div className="stat-icon-wrap"><span className="stat-icon">⏳</span></div>
          <div className="stat-info"><span className="stat-number">{stats.pending || 0}</span><span className="stat-label">Pending</span></div>
        </div>
        <div className="tasks-stat-card stat-progress" onClick={() => setFilter('in_progress')}>
          <div className="stat-icon-wrap"><span className="stat-icon">🔄</span></div>
          <div className="stat-info"><span className="stat-number">{stats.inProgress || 0}</span><span className="stat-label">In Progress</span></div>
        </div>
        <div className="tasks-stat-card stat-done" onClick={() => setFilter('completed')}>
          <div className="stat-icon-wrap"><span className="stat-icon">✅</span></div>
          <div className="stat-info"><span className="stat-number">{stats.completed || 0}</span><span className="stat-label">Completed</span></div>
        </div>
      </div>

      {stats.total > 0 && (
        <div className="tasks-progress-section">
          <div className="progress-header">
            <span className="progress-title">Overall Progress</span>
            <span className="progress-percent">{Math.round((stats.completed / stats.total) * 100)}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${(stats.completed / stats.total) * 100}%` }}></div>
          </div>
        </div>
      )}

      <div className="tasks-filters">
        {['all', 'pending', 'in_progress', 'completed'].map(f => (
          <button key={f} className={`filter-tab ${filter === f ? 'filter-active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? '🗂️ All' : f === 'pending' ? '⏳ Pending' : f === 'in_progress' ? '🔄 In Progress' : '✅ Completed'}
            <span className="filter-count">{f === 'all' ? tasks.length : tasks.filter(t => t.status === f).length}</span>
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="tasks-empty">
          <div className="tasks-empty-icon">📭</div>
          <h3>No tasks found</h3>
          <p>{filter === 'all' ? 'No tasks have been assigned yet.' : `No ${getStatusLabel(filter).toLowerCase()} tasks.`}</p>
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task, index) => (
            <div key={task.id} className={`task-card ${getStatusClass(task.status)} ${isOverdue(task.dueDate) && task.status !== 'completed' ? 'task-overdue' : ''}`} style={{ animationDelay: `${index * 0.05}s` }}>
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
                  <span className={`task-due ${isOverdue(task.dueDate) && task.status !== 'completed' ? 'overdue-text' : ''}`}>
                    📅 {formatDate(task.dueDate)}
                    {isOverdue(task.dueDate) && task.status !== 'completed' && <span className="overdue-badge">OVERDUE</span>}
                  </span>
                )}
              </div>

              <h3 className="task-title">{task.title}</h3>
              {task.description && <p className="task-description">{task.description}</p>}

              <div className="task-footer">
                <div className="task-info">
                  <span className="task-internship">💼 {task.internshipTitle}</span>
                  <span className="task-assigned-by">👤 {task.assignedByName}</span>
                </div>
                <div className="task-actions">
                  {task.status === 'pending' && (
                    <button className="task-btn btn-start" onClick={() => updateStatus(task.id, 'in_progress')} disabled={updatingId === task.id}>
                      {updatingId === task.id ? '...' : '▶️ Start'}
                    </button>
                  )}
                  {task.status === 'in_progress' && (
                    <button className="task-btn btn-complete" onClick={() => updateStatus(task.id, 'completed')} disabled={updatingId === task.id}>
                      {updatingId === task.id ? '...' : '✅ Complete'}
                    </button>
                  )}
                  {task.status === 'completed' && <span className="task-done-label">✔️ Done</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;
