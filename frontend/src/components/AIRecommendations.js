import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { crudService } from '../services/crudService';
import { computeRecommendations } from '../services/recommendationService';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const AIRecommendations = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const [internshipsRes, applicationsRes] = await Promise.all([
        crudService.getInternships({ status: 'open' }),
        crudService.getStudentApplications(user?.id),
      ]);

      const recs = computeRecommendations(
        user,
        internshipsRes.data,
        applicationsRes.data
      );

      setRecommendations(recs.slice(0, 5));
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  // Animated circular progress for match percentage
  const MatchCircle = ({ percentage }) => {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;
    
    const getColor = (pct) => {
      if (pct >= 85) return '#22C55E';
      if (pct >= 70) return '#6366F1';
      if (pct >= 50) return '#F59E0B';
      return '#94A3B8';
    };

    return (
      <div style={{ position: 'relative', width: 68, height: 68, flexShrink: 0 }}>
        <svg width="68" height="68" style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx="34" cy="34" r={radius}
            fill="none"
            stroke="rgba(99, 102, 241, 0.1)"
            strokeWidth="4"
          />
          <motion.circle
            cx="34" cy="34" r={radius}
            fill="none"
            stroke={getColor(percentage)}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '0.95rem',
          fontWeight: 700,
          color: getColor(percentage),
        }}>
          {percentage}%
        </div>
      </div>
    );
  };

  // Loading Skeleton
  if (loading) {
    return (
      <div className="ai-rec-container">
        <div className="ai-rec-header">
          <SmartToyIcon style={{ color: '#6366F1', fontSize: 24 }} />
          <h3 className="ai-rec-title">AI Recommendations</h3>
          <span className="ai-rec-badge">Loading...</span>
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="ai-rec-skeleton">
            <div className="skeleton" style={{ width: 68, height: 68, borderRadius: '50%' }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 18, width: '70%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '50%', marginBottom: 6 }} />
              <div className="skeleton" style={{ height: 12, width: '90%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="ai-rec-container">
        <div className="ai-rec-header">
          <SmartToyIcon style={{ color: '#6366F1', fontSize: 24 }} />
          <h3 className="ai-rec-title">AI Recommendations</h3>
        </div>
        <div className="ai-rec-empty">
          <AutoAwesomeIcon style={{ fontSize: 48, color: '#CBD5E1' }} />
          <p>Complete your profile with skills to get personalized recommendations!</p>
          <button className="ai-rec-cta" onClick={() => navigate('/profile')}>
            Update Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-rec-container">
      {/* Header */}
      <div className="ai-rec-header">
        <div className="ai-rec-header-icon">
          <SmartToyIcon style={{ color: '#fff', fontSize: 20 }} />
        </div>
        <div>
          <h3 className="ai-rec-title">AI Recommended Internships</h3>
          <p className="ai-rec-subtitle">Based on your skills, major & applications</p>
        </div>
        <span className="ai-rec-badge">
          <AutoAwesomeIcon style={{ fontSize: 14 }} />
          AI Powered
        </span>
      </div>

      {/* Recommendation Cards */}
      <div className="ai-rec-list">
        {recommendations.map((rec, index) => (
          <motion.div
            key={rec.internship.id}
            className="ai-rec-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.35, ease: 'easeOut' }}
            whileHover={{ scale: 1.01, y: -2 }}
          >
            <MatchCircle percentage={rec.matchPercentage} />
            
            <div className="ai-rec-card-content">
              <div className="ai-rec-card-top">
                <h4 className="ai-rec-card-title">{rec.internship.title}</h4>
                {rec.matchPercentage >= 85 && (
                  <span className="ai-rec-top-match">
                    <CheckCircleIcon style={{ fontSize: 14 }} /> Top Match
                  </span>
                )}
              </div>
              
              <div className="ai-rec-card-meta">
                <span className="ai-rec-company">{rec.internship.company}</span>
                <span className="ai-rec-meta-item">
                  <LocationOnIcon style={{ fontSize: 14 }} />
                  {rec.internship.location}
                </span>
                <span className="ai-rec-meta-item">
                  <AccessTimeIcon style={{ fontSize: 14 }} />
                  {rec.internship.duration}
                </span>
              </div>

              {/* Matched Skills */}
              {rec.matchedSkills.length > 0 && (
                <div className="ai-rec-skills">
                  {rec.matchedSkills.map(skill => (
                    <span key={skill} className="ai-rec-skill-tag">
                      <CheckCircleIcon style={{ fontSize: 12 }} />
                      {skill}
                    </span>
                  ))}
                  {(rec.internship.skills || [])
                    .filter(s => !rec.matchedSkills.map(m => m.toLowerCase()).includes(s.toLowerCase()))
                    .slice(0, 2)
                    .map(skill => (
                      <span key={skill} className="ai-rec-skill-tag ai-rec-skill-unmatched">
                        {skill}
                      </span>
                    ))}
                </div>
              )}

              <p className="ai-rec-reason">{rec.matchReason}</p>
            </div>

            <div className="ai-rec-card-actions">
              <button
                className="ai-rec-btn-view"
                onClick={() => navigate(`/internships/${rec.internship.id}`)}
              >
                View
                <ArrowForwardIcon style={{ fontSize: 16 }} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AIRecommendations;
