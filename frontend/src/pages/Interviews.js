import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../styles/interview.css';

const API = 'http://localhost:5001/api/interviews';

const MOCK_INTERVIEWS = [
  { id: 1, internshipTitle: 'Frontend Developer Internship', studentName: 'Alice Johnson', companyName: 'Tech Corp', applicationId: 1, studentId: 1, internshipId: 1, interviewDate: '2025-07-20', interviewTime: '10:00', meetLink: 'https://meet.google.com/abc-defg-hij', notes: 'Prepare questions about React and state management.', status: 'scheduled' },
  { id: 2, internshipTitle: 'Data Science Internship', studentName: 'Bob Smith', companyName: 'Data Dynamics', applicationId: 2, studentId: 2, internshipId: 2, interviewDate: '2025-06-10', interviewTime: '14:30', meetLink: 'https://meet.google.com/xyz-uvwx-yz', notes: 'Technical round - Python and ML concepts.', status: 'completed' },
  { id: 3, internshipTitle: 'Backend Developer Internship', studentName: 'Carol White', companyName: 'Tech Corp', applicationId: 3, studentId: 3, internshipId: 3, interviewDate: '2025-06-05', interviewTime: '11:00', meetLink: '', notes: 'Cancelled due to scheduling conflict.', status: 'cancelled' }
];
let mockInterviews = [...MOCK_INTERVIEWS];

const Interviews = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    applicationId: '',
    studentId: '',
    internshipId: '',
    interviewDate: '',
    interviewTime: '',
    meetLink: '',
    notes: ''
  });

  const isCompany = user?.role === 'company';

  // Load interviews
  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(API);
      setInterviews(res.data.data || []);
    } catch {
      console.warn('Using mock interview data');
      setInterviews(mockInterviews);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadApplicants = useCallback(async () => {
    if (!isCompany) return;
    try {
      const res = await axios.get(`${API}/applicants`);
      setApplicants(res.data.data || []);
    } catch {
      setApplicants([{ applicationId: 1, studentId: 1, internshipId: 1, studentName: 'Alice Johnson', internshipTitle: 'Frontend Developer Internship', applicationStatus: 'approved' }]);
    }
  }, [isCompany]);

  useEffect(() => {
    loadInterviews();
    loadApplicants();
  }, [loadInterviews, loadApplicants]);

  // Open schedule modal
  const openScheduleModal = () => {
    setEditingInterview(null);
    setForm({
      applicationId: '',
      studentId: '',
      internshipId: '',
      interviewDate: '',
      interviewTime: '',
      meetLink: '',
      notes: ''
    });
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (interview) => {
    setEditingInterview(interview);
    setForm({
      applicationId: interview.applicationId,
      studentId: interview.studentId,
      internshipId: interview.internshipId,
      interviewDate: interview.interviewDate ? interview.interviewDate.split('T')[0] : '',
      interviewTime: interview.interviewTime || '',
      meetLink: interview.meetLink || '',
      notes: interview.notes || ''
    });
    setShowModal(true);
  };

  // Handle applicant selection
  const handleApplicantSelect = (e) => {
    const selected = applicants.find(a => a.applicationId === parseInt(e.target.value));
    if (selected) {
      setForm(prev => ({
        ...prev,
        applicationId: selected.applicationId,
        studentId: selected.studentId,
        internshipId: selected.internshipId
      }));
    }
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingInterview) {
        await axios.put(`${API}/${editingInterview.id}`, { interviewDate: form.interviewDate, interviewTime: form.interviewTime, meetLink: form.meetLink, notes: form.notes, status: 'rescheduled' });
      } else {
        await axios.post(API, form);
      }
    } catch {
      // Mock save
      if (editingInterview) {
        mockInterviews = mockInterviews.map(iv => iv.id === editingInterview.id ? { ...iv, ...form, status: 'rescheduled' } : iv);
      } else {
        mockInterviews = [...mockInterviews, { id: Date.now(), ...form, internshipTitle: 'Frontend Developer Internship', studentName: 'Alice Johnson', companyName: 'Tech Corp', status: 'scheduled' }];
      }
    }
    setShowModal(false);
    loadInterviews();
  };

  // Update status
  const updateStatus = async (id, status) => {
    try { await axios.patch(`${API}/${id}/status`, { status }); } catch { mockInterviews = mockInterviews.map(iv => iv.id === id ? { ...iv, status } : iv); }
    loadInterviews();
  };

  // Delete
  const deleteInterview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this interview?')) return;
    try { await axios.delete(`${API}/${id}`); } catch { mockInterviews = mockInterviews.filter(iv => iv.id !== id); }
    loadInterviews();
  };

  // Filter
  const filteredInterviews = activeTab === 'all'
    ? interviews
    : interviews.filter(iv => iv.status === activeTab);

  const statusCounts = {
    all: interviews.length,
    scheduled: interviews.filter(iv => iv.status === 'scheduled').length,
    completed: interviews.filter(iv => iv.status === 'completed').length,
    cancelled: interviews.filter(iv => iv.status === 'cancelled').length
  };

  // Helpers
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    // If already formatted, return as-is
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    // Convert HH:MM to 12h format
    const [h, m] = timeStr.split(':');
    const hr = parseInt(h);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    const displayHr = hr % 12 || 12;
    return `${displayHr}:${m} ${ampm}`;
  };

  const isUpcoming = (dateStr) => {
    if (!dateStr) return false;
    return new Date(dateStr) >= new Date(new Date().toDateString());
  };

  return (
    <div className="interview-page">
      {/* Header */}
      <div className="interview-header">
        <h1>📅 Interviews</h1>
        {isCompany && (
          <button className="interview-schedule-btn" onClick={openScheduleModal}>
            ➕ Schedule Interview
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="interview-tabs">
        {['all', 'scheduled', 'completed', 'cancelled'].map(tab => (
          <button
            key={tab}
            className={`interview-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            <span className="tab-count">{statusCounts[tab] || 0}</span>
          </button>
        ))}
      </div>

      {/* Interview Cards */}
      {loading ? (
        <div className="interview-empty">
          <p>Loading interviews...</p>
        </div>
      ) : filteredInterviews.length === 0 ? (
        <div className="interview-empty">
          <div className="interview-empty-icon">📅</div>
          <h3>{activeTab === 'all' ? 'No Interviews Yet' : `No ${activeTab} Interviews`}</h3>
          <p>{isCompany ? 'Schedule an interview with your applicants' : 'You\'ll be notified when an interview is scheduled'}</p>
        </div>
      ) : (
        <div className="interview-grid">
          {filteredInterviews.map(iv => (
            <div key={iv.id} className={`interview-card status-${iv.status}`}>
              <div className="interview-card-header">
                <div>
                  <h3 className="interview-card-title">{iv.internshipTitle}</h3>
                  <p className="interview-card-subtitle">
                    {isCompany ? `👤 ${iv.studentName}` : `🏢 ${iv.companyName}`}
                  </p>
                </div>
                <span className={`interview-status-badge ${iv.status}`}>
                  {iv.status}
                </span>
              </div>

              <div className="interview-details">
                <div className="interview-detail-row">
                  <div className="interview-detail-icon">📅</div>
                  <div className="interview-detail-text">
                    <p className="interview-detail-label">Date</p>
                    <p className="interview-detail-value">{formatDate(iv.interviewDate)}</p>
                  </div>
                </div>

                <div className="interview-detail-row">
                  <div className="interview-detail-icon">⏰</div>
                  <div className="interview-detail-text">
                    <p className="interview-detail-label">Time</p>
                    <p className="interview-detail-value">{formatTime(iv.interviewTime)}</p>
                  </div>
                </div>
              </div>

              {/* Google Meet Link */}
              {iv.meetLink && (
                <a
                  href={iv.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="interview-meet-link"
                >
                  🔗 <span>Join Google Meet</span> →
                </a>
              )}

              {/* Notes */}
              {iv.notes && (
                <div className="interview-notes">
                  <p>📝 Notes</p>
                  <span>{iv.notes}</span>
                </div>
              )}

              {/* Actions */}
              <div className="interview-card-actions">
                {isCompany && iv.status === 'scheduled' && (
                  <>
                    <button
                      className="interview-action-btn complete"
                      onClick={() => updateStatus(iv.id, 'completed')}
                    >
                      ✓ Mark Complete
                    </button>
                    <button
                      className="interview-action-btn edit"
                      onClick={() => openEditModal(iv)}
                    >
                      ✏️ Reschedule
                    </button>
                    <button
                      className="interview-action-btn cancel"
                      onClick={() => updateStatus(iv.id, 'cancelled')}
                    >
                      ✕ Cancel
                    </button>
                  </>
                )}
                {isCompany && iv.status !== 'scheduled' && (
                  <button
                    className="interview-action-btn cancel"
                    onClick={() => deleteInterview(iv.id)}
                  >
                    🗑️ Delete
                  </button>
                )}
                {!isCompany && iv.status === 'scheduled' && isUpcoming(iv.interviewDate) && iv.meetLink && (
                  <a
                    href={iv.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="interview-action-btn complete"
                    style={{ textDecoration: 'none' }}
                  >
                    🎥 Join Meeting
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule / Edit Modal */}
      {showModal && (
        <div className="interview-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="interview-modal" onClick={e => e.stopPropagation()}>
            <h2>
              {editingInterview ? '✏️ Reschedule Interview' : '📅 Schedule Interview'}
            </h2>
            <form onSubmit={handleSubmit}>
              {/* Applicant Selection (only for new) */}
              {!editingInterview && (
                <div className="interview-form-group">
                  <label>Select Applicant *</label>
                  <select
                    className="interview-form-select"
                    value={form.applicationId}
                    onChange={handleApplicantSelect}
                    required
                  >
                    <option value="">Choose an applicant...</option>
                    {applicants.map(a => (
                      <option key={a.applicationId} value={a.applicationId}>
                        {a.studentName} — {a.internshipTitle} ({a.applicationStatus})
                      </option>
                    ))}
                  </select>
                  {applicants.length === 0 && (
                    <p style={{ fontSize: '12px', color: '#f87171', marginTop: '6px' }}>
                      No applicants found. Students need to apply first.
                    </p>
                  )}
                </div>
              )}

              {/* Date & Time */}
              <div className="interview-form-row">
                <div className="interview-form-group">
                  <label>Interview Date *</label>
                  <input
                    type="date"
                    className="interview-form-input"
                    value={form.interviewDate}
                    onChange={e => setForm({ ...form, interviewDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="interview-form-group">
                  <label>Interview Time *</label>
                  <input
                    type="time"
                    className="interview-form-input"
                    value={form.interviewTime}
                    onChange={e => setForm({ ...form, interviewTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Google Meet Link */}
              <div className="interview-form-group">
                <label>Google Meet Link</label>
                <input
                  type="url"
                  className="interview-form-input"
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  value={form.meetLink}
                  onChange={e => setForm({ ...form, meetLink: e.target.value })}
                />
              </div>

              {/* Notes */}
              <div className="interview-form-group">
                <label>Notes / Instructions</label>
                <textarea
                  className="interview-form-textarea"
                  placeholder="Any preparation instructions for the candidate..."
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              {/* Actions */}
              <div className="interview-modal-actions">
                <button
                  type="submit"
                  className="interview-modal-submit"
                  disabled={!form.interviewDate || !form.interviewTime || (!editingInterview && !form.applicationId)}
                >
                  {editingInterview ? '📅 Reschedule' : '📅 Schedule Interview'}
                </button>
                <button
                  type="button"
                  className="interview-modal-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interviews;
