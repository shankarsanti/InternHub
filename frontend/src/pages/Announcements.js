import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import '../styles/announcements.css';

const CATEGORIES = [
  { key: 'placement_news', label: 'Placement News', icon: '🎯' },
  { key: 'internship_alert', label: 'Internship Alert', icon: '🔔' },
  { key: 'event', label: 'Event', icon: '🎉' },
  { key: 'general', label: 'General', icon: '📢' },
];

const getCatInfo = (cat) => CATEGORIES.find(c => c.key === cat) || CATEGORIES[3];

const MOCK_ANNOUNCEMENTS = [
  { id: 1, title: 'New Internship Opportunities for Summer 2025', content: 'We are excited to announce new internship positions across multiple tech companies. Check the internships page for details! Applications close on July 15th.', category: 'internship_alert', priority: 'important', pinned: true, postedByName: 'Admin', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, title: 'Campus Placement Drive - Tech Corp', content: 'Tech Corp will be conducting their annual campus placement drive. Eligible students should register by June 30th. Prepare for coding rounds and technical interviews.', category: 'placement_news', priority: 'urgent', pinned: true, postedByName: 'Placement Cell', created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: 3, title: 'Workshop: Building Modern Web Apps with React', content: 'Join us for a hands-on workshop on building modern web applications using React, Node.js, and MongoDB. Date: July 5th, 2025. Venue: Auditorium B. Limited seats available!', category: 'event', priority: 'normal', pinned: false, postedByName: 'Tech Club', created_at: new Date(Date.now() - 604800000).toISOString() },
  { id: 4, title: 'System Maintenance Notice', content: 'The InternHub platform will undergo scheduled maintenance on Saturday, June 28th from 2 AM to 6 AM IST. Please save your work before the maintenance window.', category: 'general', priority: 'normal', pinned: false, postedByName: 'System Admin', created_at: new Date(Date.now() - 1209600000).toISOString() }
];

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [stats, setStats] = useState({ total: 0, placementNews: 0, internshipAlerts: 0, events: 0, general: 0, pinned: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expandedCards, setExpandedCards] = useState({});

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
      const filtered = filter === 'all' ? MOCK_ANNOUNCEMENTS : MOCK_ANNOUNCEMENTS.filter(a => a.category === filter);
      setAnnouncements(filtered);
      setStats({ total: MOCK_ANNOUNCEMENTS.length, placementNews: 1, internshipAlerts: 1, events: 1, general: 1, pinned: 2 });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatDate = (date) => {
    if (!date) return '';
    const now = new Date();
    const d = new Date(date);
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatCatLabel = (cat) => cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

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
          <p className="announce-subtitle">Stay updated with placement news, alerts, and events</p>
        </div>
      </div>

      {/* Stats */}
      <div className="announce-stats-grid">
        <div className="announce-stat s-total">
          <div className="ann-stat-icon">📋</div>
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

      {/* Feed */}
      {announcements.length === 0 ? (
        <div className="announce-empty">
          <div className="announce-empty-icon">📭</div>
          <h3>No announcements</h3>
          <p>There are no announcements in this category yet. Check back later!</p>
        </div>
      ) : (
        <div className="announce-list">
          {announcements.map((item, idx) => {
            const catInfo = getCatInfo(item.category);
            const isExpanded = expandedCards[item.id];
            return (
              <div
                key={item.id}
                className={`ann-view-card ${item.pinned ? 'ann-pinned' : ''}`}
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className={`ann-cat-icon cat-icon-${item.category}`}>
                  {catInfo.icon}
                </div>
                <div className="ann-view-body">
                  <div className="ann-card-badges" style={{ marginBottom: 6 }}>
                    {item.pinned ? <span className="ann-pin-badge">📌 Pinned</span> : null}
                    <span className={`ann-badge badge-${item.category}`}>
                      {formatCatLabel(item.category)}
                    </span>
                    {item.priority !== 'normal' && (
                      <span className={`ann-badge badge-${item.priority}`}>
                        {item.priority === 'urgent' ? '🔴 Urgent' : '🟡 Important'}
                      </span>
                    )}
                  </div>
                  <h3 className="ann-view-title">{item.title}</h3>
                  <p className={`ann-view-text ${!isExpanded && item.content.length > 200 ? 'truncated' : ''}`}>
                    {item.content}
                  </p>
                  {item.content && item.content.length > 200 && (
                    <button className="ann-read-more" onClick={() => toggleExpand(item.id)}>
                      {isExpanded ? '▲ Show less' : '▼ Read more'}
                    </button>
                  )}
                  <div className="ann-view-meta">
                    <span>👤 {item.postedByName}</span>
                    <span>🕐 {formatDate(item.created_at)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Announcements;
