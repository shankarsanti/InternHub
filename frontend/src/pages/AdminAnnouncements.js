import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import '../styles/announcements.css';

const CATEGORIES = [
  { key: 'placement_news', label: 'Placement News', icon: '🎯', color: '#10b981' },
  { key: 'internship_alert', label: 'Internship Alert', icon: '🔔', color: '#3b82f6' },
  { key: 'event', label: 'Event', icon: '🎉', color: '#f59e0b' },
  { key: 'general', label: 'General', icon: '📢', color: '#6366f1' },
];

const PRIORITIES = [
  { key: 'normal', label: 'Normal', icon: '🟢' },
  { key: 'important', label: 'Important', icon: '🟡' },
  { key: 'urgent', label: 'Urgent', icon: '🔴' },
];

const getCatInfo = (cat) => CATEGORIES.find(c => c.key === cat) || CATEGORIES[3];

const MOCK_ADMIN_ANN = [
  { id: 1, title: 'New Internship Opportunities for Summer 2025', content: 'We are excited to announce new internship positions across multiple tech companies. Check the internships page for details!', category: 'internship_alert', priority: 'important', pinned: true, postedByName: 'Admin', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, title: 'Campus Placement Drive - Tech Corp', content: 'Tech Corp will be conducting their annual campus placement drive. Eligible students should register by June 30th.', category: 'placement_news', priority: 'urgent', pinned: true, postedByName: 'Admin', created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: 3, title: 'Workshop: Building Modern Web Apps', content: 'Join us for a hands-on workshop on building modern web applications using React, Node.js, and MongoDB.', category: 'event', priority: 'normal', pinned: false, postedByName: 'Admin', created_at: new Date(Date.now() - 604800000).toISOString() },
  { id: 4, title: 'System Maintenance Notice', content: 'The InternHub platform will undergo scheduled maintenance on Saturday.', category: 'general', priority: 'normal', pinned: false, postedByName: 'Admin', created_at: new Date(Date.now() - 1209600000).toISOString() }
];
let mockAdminAnn = [...MOCK_ADMIN_ANN];

const AdminAnnouncements = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [stats, setStats] = useState({ total: 0, placementNews: 0, internshipAlerts: 0, events: 0, general: 0, pinned: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});
  const [formData, setFormData] = useState({ title: '', content: '', category: '', priority: 'normal' });

  const computeStats = (list) => ({
    total: list.length,
    placementNews: list.filter(a => a.category === 'placement_news').length,
    internshipAlerts: list.filter(a => a.category === 'internship_alert').length,
    events: list.filter(a => a.category === 'event').length,
    general: list.filter(a => a.category === 'general').length,
    pinned: list.filter(a => a.pinned).length
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [annRes, statsRes] = await Promise.all([
        axios.get('http://localhost:5001/api/announcements', { params: filter !== 'all' ? { category: filter } : {} }),
        axios.get('http://localhost:5001/api/announcements/stats')
      ]);
      setAnnouncements(annRes.data.data || []);
      setStats(statsRes.data.data || stats);
    } catch {
      const filtered = filter === 'all' ? mockAdminAnn : mockAdminAnn.filter(a => a.category === filter);
      setAnnouncements(filtered);
      setStats(computeStats(mockAdminAnn));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setEditingItem(null);
    setFormData({ title: '', content: '', category: '', priority: 'normal' });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({ title: item.title, content: item.content, category: item.category, priority: item.priority });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content || !formData.category) { alert('Please fill in all required fields'); return; }
    try {
      setSubmitting(true);
      if (editingItem) {
        try { await axios.put(`http://localhost:5001/api/announcements/${editingItem.id}`, formData); } catch { mockAdminAnn = mockAdminAnn.map(a => a.id === editingItem.id ? { ...a, ...formData } : a); }
      } else {
        try { await axios.post('http://localhost:5001/api/announcements', formData); } catch {
          mockAdminAnn = [{ id: Date.now(), ...formData, pinned: false, postedByName: user?.fullName || 'Admin', created_at: new Date().toISOString() }, ...mockAdminAnn];
        }
      }
      setShowModal(false);
      await fetchData();
    } finally { setSubmitting(false); }
  };

  const togglePin = async (id) => {
    try { await axios.patch(`http://localhost:5001/api/announcements/${id}/pin`); } catch { mockAdminAnn = mockAdminAnn.map(a => a.id === id ? { ...a, pinned: !a.pinned } : a); }
    await fetchData();
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try { await axios.delete(`http://localhost:5001/api/announcements/${id}`); } catch { mockAdminAnn = mockAdminAnn.filter(a => a.id !== id); }
    await fetchData();
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatCatLabel = (cat) => {
    return cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <div className="announce-loading">
        <div className="announce-spinner"></div>
        <p>Loading announcements...</p>
      </div>
    );
  }

  return (
    <div className="announce-container">
      {/* Header */}
      <div className="announce-header">
        <div>
          <h1 className="announce-title">
            <span className="announce-title-icon">📢</span>
            Announcements
          </h1>
          <p className="announce-subtitle">Post placement news, internship alerts, and events</p>
        </div>
        <button className="announce-create-btn" onClick={openCreate}>
          <span>➕</span> New Announcement
        </button>
      </div>

      {/* Stats */}
      <div className="announce-stats-grid">
        <div className="announce-stat s-total">
          <div className="ann-stat-icon">📊</div>
          <div className="ann-stat-info">
            <span className="ann-stat-num">{stats.total}</span>
            <span className="ann-stat-label">Total</span>
          </div>
        </div>
        <div className="announce-stat s-placement">
          <div className="ann-stat-icon">🎯</div>
          <div className="ann-stat-info">
            <span className="ann-stat-num">{stats.placementNews}</span>
            <span className="ann-stat-label">Placement</span>
          </div>
        </div>
        <div className="announce-stat s-internship">
          <div className="ann-stat-icon">🔔</div>
          <div className="ann-stat-info">
            <span className="ann-stat-num">{stats.internshipAlerts}</span>
            <span className="ann-stat-label">Internship</span>
          </div>
        </div>
        <div className="announce-stat s-event">
          <div className="ann-stat-icon">🎉</div>
          <div className="ann-stat-info">
            <span className="ann-stat-num">{stats.events}</span>
            <span className="ann-stat-label">Events</span>
          </div>
        </div>
        <div className="announce-stat s-pinned">
          <div className="ann-stat-icon">📌</div>
          <div className="ann-stat-info">
            <span className="ann-stat-num">{stats.pinned}</span>
            <span className="ann-stat-label">Pinned</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="announce-filters">
        {[
          { key: 'all', label: 'All', icon: '📋', count: stats.total },
          { key: 'placement_news', label: 'Placement', icon: '🎯', count: stats.placementNews },
          { key: 'internship_alert', label: 'Internship', icon: '🔔', count: stats.internshipAlerts },
          { key: 'event', label: 'Events', icon: '🎉', count: stats.events },
          { key: 'general', label: 'General', icon: '📢', count: stats.general },
        ].map(f => (
          <button
            key={f.key}
            className={`ann-filter ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            <span>{f.icon}</span> {f.label}
            <span className="ann-filter-count">{f.count}</span>
          </button>
        ))}
      </div>

      {/* List */}
      {announcements.length === 0 ? (
        <div className="announce-empty">
          <div className="announce-empty-icon">📢</div>
          <h3>No announcements yet</h3>
          <p>Post your first announcement to keep students and companies informed.</p>
        </div>
      ) : (
        <div className="announce-list">
          {announcements.map((item, idx) => {
            const catInfo = getCatInfo(item.category);
            const isExpanded = expandedCards[item.id];
            return (
              <div
                key={item.id}
                className={`ann-card cat-${item.category} ${item.pinned ? 'ann-pinned' : ''}`}
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className="ann-card-header">
                  <div className="ann-card-badges">
                    {item.pinned ? <span className="ann-pin-badge">📌 Pinned</span> : null}
                    <span className={`ann-badge badge-${item.category}`}>
                      {catInfo.icon} {formatCatLabel(item.category)}
                    </span>
                    {item.priority !== 'normal' && (
                      <span className={`ann-badge badge-${item.priority}`}>
                        {item.priority === 'urgent' ? '🔴' : '🟡'} {item.priority}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="ann-card-title">{item.title}</h3>
                <p className={`ann-card-content ${!isExpanded ? 'truncated' : ''}`}>
                  {item.content}
                </p>
                {item.content && item.content.length > 200 && (
                  <button className="ann-read-more" onClick={() => toggleExpand(item.id)}>
                    {isExpanded ? '▲ Show less' : '▼ Read more'}
                  </button>
                )}

                <div className="ann-card-footer">
                  <div className="ann-card-meta">
                    <span>👤 {item.postedByName}</span>
                    <span>📅 {formatDate(item.created_at)}</span>
                  </div>
                  <div className="ann-card-actions">
                    <button
                      className={`ann-btn ann-btn-pin ${item.pinned ? 'pinned' : ''}`}
                      onClick={() => togglePin(item.id)}
                    >
                      📌 {item.pinned ? 'Unpin' : 'Pin'}
                    </button>
                    <button className="ann-btn ann-btn-edit" onClick={() => openEdit(item)}>
                      ✏️ Edit
                    </button>
                    <button className="ann-btn ann-btn-delete" onClick={() => deleteItem(item.id)}>
                      🗑️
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
        <div className="ann-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ann-modal" onClick={e => e.stopPropagation()}>
            <div className="ann-modal-header">
              <h2>{editingItem ? '✏️ Edit Announcement' : '📢 New Announcement'}</h2>
              <button className="ann-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="ann-form">
              <div className="ann-form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Announcement title..."
                  required
                />
              </div>

              <div className="ann-form-group">
                <label>Category *</label>
                <div className="ann-cat-options">
                  {CATEGORIES.map(cat => (
                    <div
                      key={cat.key}
                      className={`ann-cat-option ${formData.category === cat.key ? 'selected' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, category: cat.key }))}
                    >
                      <span className="ann-cat-option-icon">{cat.icon}</span>
                      <span className="ann-cat-option-text">{cat.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ann-form-group">
                <label>Priority</label>
                <select
                  value={formData.priority}
                  onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                >
                  {PRIORITIES.map(p => (
                    <option key={p.key} value={p.key}>{p.icon} {p.label}</option>
                  ))}
                </select>
              </div>

              <div className="ann-form-group">
                <label>Content *</label>
                <textarea
                  value={formData.content}
                  onChange={e => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Write your announcement here..."
                  rows={6}
                  required
                />
              </div>

              <div className="ann-form-actions">
                <button type="button" className="ann-btn-cancel" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="ann-btn-submit" disabled={submitting}>
                  {submitting ? 'Posting...' : editingItem ? 'Update' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnnouncements;
