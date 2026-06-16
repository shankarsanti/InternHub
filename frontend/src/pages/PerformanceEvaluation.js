import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import '../styles/performance.css';

// Interactive Star Rating Component
const StarRating = ({ value, onChange, size = '1.8rem', readonly = false }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className={readonly ? 'star-rating-display' : 'perf-rating-stars-input'}>
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          className={`${readonly ? 'star-d' : 'star-input'} ${star <= (hovered || value) ? 'filled' : ''}`}
          style={{ fontSize: size }}
          onClick={() => !readonly && onChange(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
        >
          ★
        </span>
      ))}
      {readonly && <span className="star-value">{value}/5</span>}
    </div>
  );
};

const MOCK_PE_EVALS = [
  { id: 1, student_id: 1, internship_id: 1, studentName: 'Alice Johnson', internshipTitle: 'Frontend Developer Internship', technical_skills: 4, communication: 5, teamwork: 4, punctuality: 5, proactiveness: 4, comments: 'Excellent work on the React dashboard.', created_at: '2025-07-15' },
  { id: 2, student_id: 2, internship_id: 1, studentName: 'Bob Smith', internshipTitle: 'Frontend Developer Internship', technical_skills: 3, communication: 4, teamwork: 5, punctuality: 3, proactiveness: 4, comments: 'Good team player, needs improvement in technical skills.', created_at: '2025-07-20' }
];
const MOCK_PE_STUDENTS = [
  { id: 1, fullName: 'Alice Johnson', internshipId: 1, internshipTitle: 'Frontend Developer Internship' },
  { id: 2, fullName: 'Bob Smith', internshipId: 1, internshipTitle: 'Frontend Developer Internship' }
];
let mockPeEvals = [...MOCK_PE_EVALS];

const PerformanceEvaluation = () => {
  const [evaluations, setEvaluations] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEval, setEditingEval] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    studentId: '', internshipId: '', technicalSkills: 0, communication: 0, teamwork: 0, punctuality: 0, proactiveness: 0, comments: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [evalRes, studentRes] = await Promise.all([
        axios.get('http://localhost:5001/api/performance/my-evaluations'),
        axios.get('http://localhost:5001/api/performance/students')
      ]);
      setEvaluations(evalRes.data.data || []);
      setStudents(studentRes.data.data || []);
    } catch {
      setEvaluations(mockPeEvals);
      setStudents(MOCK_PE_STUDENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const getAverage = (e) => {
    const avg = ((e.technical_skills || 0) + (e.communication || 0) + (e.teamwork || 0) + (e.punctuality || 0) + (e.proactiveness || 0)) / 5;
    return avg.toFixed(1);
  };

  const getFormAverage = () => {
    const { technicalSkills, communication, teamwork, punctuality, proactiveness } = formData;
    const total = technicalSkills + communication + teamwork + punctuality + proactiveness;
    if (total === 0) return '0.0';
    return (total / 5).toFixed(1);
  };

  const overallStats = evaluations.length > 0 ? {
    total: evaluations.length,
    avgScore: (evaluations.reduce((sum, e) => sum + parseFloat(getAverage(e)), 0) / evaluations.length).toFixed(1),
    bestScore: Math.max(...evaluations.map(e => parseFloat(getAverage(e)))).toFixed(1),
    latest: evaluations[0]?.studentName || '-'
  } : { total: 0, avgScore: '0.0', bestScore: '0.0', latest: '-' };

  const openCreateModal = () => {
    setEditingEval(null);
    setFormData({ studentId: '', internshipId: '', technicalSkills: 0, communication: 0, teamwork: 0, punctuality: 0, proactiveness: 0, comments: '' });
    setShowModal(true);
  };

  const openEditModal = (evalItem) => {
    setEditingEval(evalItem);
    setFormData({ studentId: String(evalItem.student_id), internshipId: String(evalItem.internship_id), technicalSkills: evalItem.technical_skills, communication: evalItem.communication, teamwork: evalItem.teamwork, punctuality: evalItem.punctuality, proactiveness: evalItem.proactiveness, comments: evalItem.comments || '' });
    setShowModal(true);
  };

  const handleStudentChange = (e) => {
    const selectedId = e.target.value;
    const student = students.find(s => s.id === parseInt(selectedId));
    setFormData(prev => ({ ...prev, studentId: selectedId, internshipId: student ? String(student.internshipId) : '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { technicalSkills, communication, teamwork, punctuality, proactiveness } = formData;
    if ([technicalSkills, communication, teamwork, punctuality, proactiveness].some(v => v === 0)) { alert('Please rate all parameters (1-5 stars)'); return; }
    if (!formData.studentId || !formData.internshipId) { alert('Please select a student'); return; }

    try {
      setSubmitting(true);
      if (editingEval) {
        try { await axios.put(`http://localhost:5001/api/performance/${editingEval.id}`, formData); } catch {
          mockPeEvals = mockPeEvals.map(e => e.id === editingEval.id ? { ...e, technical_skills: formData.technicalSkills, communication: formData.communication, teamwork: formData.teamwork, punctuality: formData.punctuality, proactiveness: formData.proactiveness, comments: formData.comments } : e);
        }
      } else {
        try { await axios.post('http://localhost:5001/api/performance', formData); } catch {
          const student = students.find(s => String(s.id) === String(formData.studentId));
          mockPeEvals = [...mockPeEvals, { id: Date.now(), student_id: parseInt(formData.studentId), internship_id: parseInt(formData.internshipId), studentName: student?.fullName || 'Student', internshipTitle: student?.internshipTitle || 'Internship', technical_skills: formData.technicalSkills, communication: formData.communication, teamwork: formData.teamwork, punctuality: formData.punctuality, proactiveness: formData.proactiveness, comments: formData.comments, created_at: new Date().toISOString() }];
        }
      }
      setShowModal(false);
      await fetchData();
    } finally { setSubmitting(false); }
  };

  const deleteEvaluation = async (id) => {
    if (!window.confirm('Are you sure you want to delete this evaluation?')) return;
    try { await axios.delete(`http://localhost:5001/api/performance/${id}`); } catch { mockPeEvals = mockPeEvals.filter(e => e.id !== id); }
    await fetchData();
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const getScoreGrade = (score) => {
    if (score >= 4.5) return { label: 'Outstanding', color: '#10b981' };
    if (score >= 3.5) return { label: 'Good', color: '#eab308' };
    if (score >= 2.5) return { label: 'Average', color: '#f59e0b' };
    return { label: 'Needs Improvement', color: '#ef4444' };
  };

  if (loading) {
    return (
      <div className="perf-loading">
        <div className="perf-loading-spinner"></div>
        <p>Loading evaluations...</p>
      </div>
    );
  }

  return (
    <div className="perf-container">
      {/* Header */}
      <div className="perf-header">
        <div>
          <h1 className="perf-title">
            <span className="perf-title-icon">⭐</span>
            Performance Evaluations
          </h1>
          <p className="perf-subtitle">Rate your interns across key parameters</p>
        </div>
        <button className="perf-create-btn" onClick={openCreateModal}>
          <span>➕</span> New Evaluation
        </button>
      </div>

      {/* Stats */}
      <div className="perf-stats-grid">
        <div className="perf-stat-card stat-total">
          <div className="perf-stat-icon">📊</div>
          <div className="perf-stat-info">
            <span className="perf-stat-number">{overallStats.total}</span>
            <span className="perf-stat-label">Evaluations</span>
          </div>
        </div>
        <div className="perf-stat-card stat-avg">
          <div className="perf-stat-icon">⭐</div>
          <div className="perf-stat-info">
            <span className="perf-stat-number">{overallStats.avgScore}</span>
            <span className="perf-stat-label">Avg Rating</span>
          </div>
        </div>
        <div className="perf-stat-card stat-best">
          <div className="perf-stat-icon">🏆</div>
          <div className="perf-stat-info">
            <span className="perf-stat-number">{overallStats.bestScore}</span>
            <span className="perf-stat-label">Best Score</span>
          </div>
        </div>
        <div className="perf-stat-card stat-recent">
          <div className="perf-stat-icon">🕐</div>
          <div className="perf-stat-info">
            <span className="perf-stat-number" style={{ fontSize: '1rem' }}>{overallStats.latest}</span>
            <span className="perf-stat-label">Latest Evaluated</span>
          </div>
        </div>
      </div>

      {/* Evaluations List */}
      {evaluations.length === 0 ? (
        <div className="perf-empty">
          <div className="perf-empty-icon">⭐</div>
          <h3>No evaluations yet</h3>
          <p>Click "New Evaluation" to rate your first intern.</p>
        </div>
      ) : (
        <div className="perf-list">
          {evaluations.map((evalItem, index) => {
            const avg = getAverage(evalItem);
            const grade = getScoreGrade(parseFloat(avg));
            return (
              <div key={evalItem.id} className="perf-card" style={{ animationDelay: `${index * 0.05}s` }}>
                <div className="perf-card-header">
                  <div>
                    <h3 className="perf-card-name">🎓 {evalItem.studentName}</h3>
                    <p className="perf-card-meta">💼 {evalItem.internshipTitle}</p>
                  </div>
                  <div className="perf-final-score">
                    <span className="perf-final-label">Final Score</span>
                    <span className="perf-final-value">{avg}</span>
                    <span className="perf-final-max" style={{ color: grade.color }}>{grade.label}</span>
                  </div>
                </div>

                <div className="perf-ratings-grid">
                  {[
                    { label: 'Communication', value: evalItem.communication },
                    { label: 'Technical Skills', value: evalItem.technical_skills },
                    { label: 'Team Work', value: evalItem.teamwork },
                    { label: 'Punctuality', value: evalItem.punctuality },
                    { label: 'Proactiveness', value: evalItem.proactiveness },
                  ].map(param => (
                    <div key={param.label} className="perf-rating-item">
                      <span className="perf-rating-label">{param.label}</span>
                      <div className="perf-rating-stars">
                        <StarRating value={param.value} readonly size="1.1rem" />
                      </div>
                    </div>
                  ))}
                </div>

                {evalItem.comments && (
                  <div className="perf-comments">
                    <div className="perf-comments-label">💬 Feedback</div>
                    <p className="perf-comments-text">{evalItem.comments}</p>
                  </div>
                )}

                <div className="perf-card-footer">
                  <span className="perf-card-date">📅 {formatDate(evalItem.created_at)}</span>
                  <div className="perf-card-actions">
                    <button className="perf-btn perf-btn-edit" onClick={() => openEditModal(evalItem)}>
                      ✏️ Edit
                    </button>
                    <button className="perf-btn perf-btn-delete" onClick={() => deleteEvaluation(evalItem.id)}>
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="perf-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="perf-modal" onClick={e => e.stopPropagation()}>
            <div className="perf-modal-header">
              <h2>{editingEval ? '✏️ Edit Evaluation' : '⭐ Rate Student'}</h2>
              <button className="perf-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="perf-form">
              {/* Student Selection */}
              <div className="perf-form-group">
                <label>Student *</label>
                <select
                  value={formData.studentId}
                  onChange={handleStudentChange}
                  required
                  disabled={!!editingEval}
                >
                  <option value="">Select student...</option>
                  {students.map(s => (
                    <option key={`${s.id}-${s.internshipId}`} value={s.id}>
                      {s.fullName} — {s.internshipTitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Star Ratings for each parameter */}
              {[
                { key: 'communication', label: '💬 Communication', icon: '💬' },
                { key: 'technicalSkills', label: '💻 Technical Skills', icon: '💻' },
                { key: 'teamwork', label: '🤝 Team Work', icon: '🤝' },
                { key: 'punctuality', label: '⏰ Attendance / Punctuality', icon: '⏰' },
                { key: 'proactiveness', label: '🚀 Proactiveness', icon: '🚀' },
              ].map(param => (
                <div key={param.key} className="perf-rating-field">
                  <div className="perf-rating-field-label">
                    <span className="perf-rating-field-name">{param.label}</span>
                    <span className="perf-rating-field-value">
                      {formData[param.key] > 0 ? `${formData[param.key]}/5` : 'Not rated'}
                    </span>
                  </div>
                  <StarRating
                    value={formData[param.key]}
                    onChange={(val) => setFormData(prev => ({ ...prev, [param.key]: val }))}
                  />
                </div>
              ))}

              {/* Final Score Preview */}
              <div className="perf-score-preview">
                <span className="perf-score-preview-label">Final Score:</span>
                <span className="perf-score-preview-value">{getFormAverage()}/5.0</span>
                <div className="perf-score-preview-stars">
                  {[1, 2, 3, 4, 5].map(s => (
                    <span key={s} className={`star-p ${s <= Math.round(parseFloat(getFormAverage())) ? 'filled' : ''}`}>★</span>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div className="perf-form-group">
                <label>💬 Feedback / Comments</label>
                <textarea
                  value={formData.comments}
                  onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Share detailed feedback about the student's performance..."
                  rows={4}
                />
              </div>

              <div className="perf-form-actions">
                <button type="button" className="perf-btn-cancel" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="perf-btn-submit" disabled={submitting}>
                  {submitting ? 'Saving...' : editingEval ? 'Update Evaluation' : 'Submit Evaluation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceEvaluation;
