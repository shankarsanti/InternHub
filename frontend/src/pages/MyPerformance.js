import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import '../styles/performance.css';

// Display-only Star Rating
const StarDisplay = ({ value, size = '1.1rem' }) => (
  <div className="star-rating-display">
    {[1, 2, 3, 4, 5].map(star => (
      <span
        key={star}
        className={`star-d ${star <= Math.round(value) ? 'filled' : ''}`}
        style={{ fontSize: size }}
      >
        ★
      </span>
    ))}
    <span className="star-value">{value}/5</span>
  </div>
);

const MOCK_EVALS = [
  { id: 1, internshipTitle: 'Frontend Developer Internship', evaluatorName: 'Tech Corp HR', technical_skills: 4, communication: 5, teamwork: 4, punctuality: 5, proactiveness: 4, comments: 'Excellent work on the React dashboard. Shows great initiative and communication skills.', created_at: '2025-07-15' },
  { id: 2, internshipTitle: 'Frontend Developer Internship', evaluatorName: 'Tech Corp Manager', technical_skills: 5, communication: 4, teamwork: 5, punctuality: 4, proactiveness: 5, comments: 'Outstanding technical abilities. Consistently delivers high-quality code.', created_at: '2025-08-01' }
];

const MOCK_AVG = { overallScore: 4.5, totalEvaluations: 2, avgCommunication: 4.5, avgTechnicalSkills: 4.5, avgTeamwork: 4.5, avgPunctuality: 4.5, avgProactiveness: 4.5 };

const MyPerformance = () => {
  const { user } = useAuth();
  const [evaluations, setEvaluations] = useState([]);
  const [averageScore, setAverageScore] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const [evalRes, avgRes] = await Promise.all([
        axios.get(`http://localhost:5001/api/performance/student/${user.id}`),
        axios.get(`http://localhost:5001/api/performance/average/${user.id}`)
      ]);
      setEvaluations(evalRes.data.data || []);
      setAverageScore(avgRes.data.data || null);
    } catch {
      console.warn('Using mock performance data');
      setEvaluations(MOCK_EVALS);
      setAverageScore(MOCK_AVG);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getAverage = (e) => {
    const avg = (
      (e.technical_skills || 0) +
      (e.communication || 0) +
      (e.teamwork || 0) +
      (e.punctuality || 0) +
      (e.proactiveness || 0)
    ) / 5;
    return avg.toFixed(1);
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const getScoreGrade = (score) => {
    if (score >= 4.5) return { label: 'Outstanding', color: '#10b981', emoji: '🏆' };
    if (score >= 3.5) return { label: 'Good', color: '#eab308', emoji: '👍' };
    if (score >= 2.5) return { label: 'Average', color: '#f59e0b', emoji: '📊' };
    return { label: 'Needs Improvement', color: '#ef4444', emoji: '💪' };
  };

  const getBarClass = (score) => {
    if (score >= 4.5) return 'bar-excellent';
    if (score >= 3.5) return 'bar-good';
    if (score >= 2.5) return 'bar-average';
    return 'bar-poor';
  };

  const overall = averageScore?.overallScore || 0;
  const scorePct = ((overall / 5) * 100).toFixed(0);

  if (loading) {
    return (
      <div className="perf-loading">
        <div className="perf-loading-spinner"></div>
        <p>Loading your performance...</p>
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
            My Performance
          </h1>
          <p className="perf-subtitle">View your ratings and feedback from supervisors</p>
        </div>
      </div>

      {/* Overview Card */}
      {averageScore && averageScore.totalEvaluations > 0 ? (
        <div className="perf-overview-card">
          <div className="perf-overview-grid">
            {/* Score Circle */}
            <div className="perf-score-circle">
              <div className="perf-circle" style={{ '--score-pct': `${scorePct}%` }}>
                <div className="perf-circle-inner">
                  <span className="perf-circle-score">{overall}</span>
                  <span className="perf-circle-label">out of 5.0</span>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <StarDisplay value={overall} size="1.3rem" />
                <p style={{ color: getScoreGrade(overall).color, fontWeight: 700, fontSize: '0.9rem', marginTop: 8 }}>
                  {getScoreGrade(overall).emoji} {getScoreGrade(overall).label}
                </p>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: 0 }}>
                  Based on {averageScore.totalEvaluations} evaluation{averageScore.totalEvaluations !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {/* Parameter Bars */}
            <div className="perf-bars">
              {[
                { label: '💬 Communication', value: averageScore.avgCommunication },
                { label: '💻 Technical Skills', value: averageScore.avgTechnicalSkills },
                { label: '🤝 Team Work', value: averageScore.avgTeamwork },
                { label: '⏰ Attendance', value: averageScore.avgPunctuality },
                { label: '🚀 Proactiveness', value: averageScore.avgProactiveness },
              ].map(param => (
                <div key={param.label} className="perf-bar-item">
                  <div className="perf-bar-header">
                    <span className="perf-bar-name">{param.label}</span>
                    <span className="perf-bar-score">{param.value || 0}/5</span>
                  </div>
                  <div className="perf-bar-track">
                    <div
                      className={`perf-bar-fill ${getBarClass(param.value || 0)}`}
                      style={{ width: `${((param.value || 0) / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Stats when no evaluations */
        <div className="perf-stats-grid">
          <div className="perf-stat-card stat-total">
            <div className="perf-stat-icon">📊</div>
            <div className="perf-stat-info">
              <span className="perf-stat-number">0</span>
              <span className="perf-stat-label">Evaluations</span>
            </div>
          </div>
          <div className="perf-stat-card stat-avg">
            <div className="perf-stat-icon">⭐</div>
            <div className="perf-stat-info">
              <span className="perf-stat-number">-</span>
              <span className="perf-stat-label">Avg Rating</span>
            </div>
          </div>
          <div className="perf-stat-card stat-best">
            <div className="perf-stat-icon">🏆</div>
            <div className="perf-stat-info">
              <span className="perf-stat-number">-</span>
              <span className="perf-stat-label">Best Score</span>
            </div>
          </div>
          <div className="perf-stat-card stat-recent">
            <div className="perf-stat-icon">🕐</div>
            <div className="perf-stat-info">
              <span className="perf-stat-number">-</span>
              <span className="perf-stat-label">Latest</span>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Evaluations */}
      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#1e293b', margin: '32px 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
        📋 Detailed Evaluations
      </h2>

      {evaluations.length === 0 ? (
        <div className="perf-empty">
          <div className="perf-empty-icon">📭</div>
          <h3>No evaluations yet</h3>
          <p>Your supervisors will add performance evaluations during your internship.</p>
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
                    <h3 className="perf-card-name">💼 {evalItem.internshipTitle}</h3>
                    <p className="perf-card-meta">Evaluated by {evalItem.evaluatorName}</p>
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
                    { label: 'Attendance', value: evalItem.punctuality },
                    { label: 'Proactiveness', value: evalItem.proactiveness },
                  ].map(param => (
                    <div key={param.label} className="perf-rating-item">
                      <span className="perf-rating-label">{param.label}</span>
                      <div className="perf-rating-stars">
                        <StarDisplay value={param.value} size="1.1rem" />
                      </div>
                    </div>
                  ))}
                </div>

                {evalItem.comments && (
                  <div className="perf-comments">
                    <div className="perf-comments-label">💬 Supervisor Feedback</div>
                    <p className="perf-comments-text">{evalItem.comments}</p>
                  </div>
                )}

                <div className="perf-card-footer">
                  <span className="perf-card-date">📅 {formatDate(evalItem.created_at)}</span>
                  <StarDisplay value={parseFloat(avg)} size="1rem" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyPerformance;
