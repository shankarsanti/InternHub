import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/apiService';
import '../styles/resumeanalyzer.css';

// ─── Circular Progress Ring ────────────────────────────────────────────────────
const ProgressRing = ({ percentage }) => {
  const [animatedPct, setAnimatedPct] = useState(0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPct / 100) * circumference;

  const colorClass =
    percentage >= 90 ? 'excellent' :
    percentage >= 75 ? 'good' :
    percentage >= 50 ? 'moderate' : 'low';

  const colorLabel =
    percentage >= 90 ? '🌟 Excellent Match' :
    percentage >= 75 ? '✅ Strong Match' :
    percentage >= 50 ? '⚡ Moderate Match' : '📚 Low Match';

  useEffect(() => {
    // Animate from 0 → percentage
    let start = null;
    const duration = 1500;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      setAnimatedPct(Math.round(progress * percentage));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [percentage]);

  return (
    <div className="ra-ring-wrapper">
      <div className="ra-ring-container">
        <svg className="ra-ring-svg" viewBox="0 0 180 180">
          <circle className="ra-ring-bg" cx="90" cy="90" r={radius} />
          <circle
            className={`ra-ring-fill ra-stroke-${colorClass}`}
            cx="90" cy="90" r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="ra-ring-percent-text">
          <span className={`ra-percent-number ra-${colorClass}`}>{animatedPct}%</span>
          <span className="ra-percent-label">Match</span>
        </div>
      </div>
      <div className={`ra-match-label ra-${colorClass}`}>{colorLabel}</div>
    </div>
  );
};

// ─── Skill Badge ───────────────────────────────────────────────────────────────
const SkillBadge = ({ skill, type, delay = 0 }) => {
  const typeClass = {
    matched: 'ra-skill-badge-matched',
    missing: 'ra-skill-badge-missing',
    extra:   'ra-skill-badge-extra',
  }[type];
  const icon = { matched: '✓', missing: '✕', extra: '+' }[type];

  return (
    <span
      className={`ra-skill-badge ${typeClass}`}
      style={{ animationDelay: `${delay * 60}ms` }}
    >
      {icon} {skill}
    </span>
  );
};

// ─── Recommendation box ────────────────────────────────────────────────────────
const Recommendation = ({ text, percentage }) => {
  const cls =
    percentage >= 90 ? 'ra-rec-excellent' :
    percentage >= 75 ? 'ra-rec-good' :
    percentage >= 50 ? 'ra-rec-moderate' : 'ra-rec-low';
  return (
    <div className={`ra-recommendation ${cls}`}>
      💡 <strong>Recommendation: </strong>{text}
    </div>
  );
};

// ─── Main Page ─────────────────────────────────────────────────────────────────
const ResumeAnalyzer = () => {
  const fileInputRef = useRef(null);

  const [internships, setInternships] = useState([]);
  const [selectedInternshipId, setSelectedInternshipId] = useState('');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Fetch available internships on mount
  useEffect(() => {
    apiService.getInternships()
      .then((res) => {
        const open = (res.data || []).filter((i) => i.status === 'open');
        setInternships(open);
        if (open.length) setSelectedInternshipId(open[0].id);
      })
      .catch(() => setError('Failed to load internships.'));
  }, []);

  // ── File handling ──
  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type === 'application/pdf') {
      setFile(dropped);
      setError('');
    } else {
      setError('Only PDF files are accepted.');
    }
  };

  const handleFileSelect = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (selected.size > 5 * 1024 * 1024) {
        setError('File must be under 5 MB.');
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  // ── Analyze ──
  const handleAnalyze = async () => {
    if (!file)                  { setError('Please upload your resume (PDF).'); return; }
    if (!selectedInternshipId)  { setError('Please select an internship.'); return; }

    setAnalyzing(true);
    setResults(null);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await apiService.analyzeResume(selectedInternshipId, formData);
      setResults(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResults(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="ra-page">
      {/* ── Header ── */}
      <div className="ra-header">
        <div className="ra-header-badge">🤖 AI-Powered</div>
        <h1 className="ra-title">Resume Analyzer</h1>
        <p className="ra-subtitle">
          Upload your resume and instantly see how well your skills match any internship listing.
        </p>
      </div>

      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: results ? '1fr 1fr' : '1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* ── Left: Upload Form ── */}
          <div className="ra-upload-card card">
            <div className="ra-card-header">
              <h5>📄 Upload & Analyze</h5>
            </div>
            <div style={{ padding: '1.5rem' }}>

              {/* Drop Zone */}
              <div
                className={`ra-dropzone ${dragging ? 'dragover' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleFileDrop}
              >
                <span className="ra-dropzone-icon">📋</span>
                <p className="ra-dropzone-text">
                  {file ? 'Click to replace file' : 'Drop your resume here'}
                </p>
                <p className="ra-dropzone-hint">PDF only · Max 5 MB</p>
                {file && (
                  <div className="ra-file-chosen">
                    <span>📎</span>
                    <span>{file.name}</span>
                    <span style={{ color: '#10b981', marginLeft: 'auto' }}>✓ Ready</span>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />

              {/* Internship Selector */}
              <div style={{ marginTop: '1.2rem' }}>
                <p className="ra-select-label">🏢 Match Against Internship</p>
                <select
                  id="internship-select"
                  className="form-select"
                  value={selectedInternshipId}
                  onChange={(e) => setSelectedInternshipId(e.target.value)}
                  disabled={!internships.length}
                >
                  {!internships.length && (
                    <option value="">No open internships available</option>
                  )}
                  {internships.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.title} {i.companyName ? `— ${i.companyName}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Error */}
              {error && (
                <div className="alert alert-danger mt-3" style={{ padding: '0.75rem 1rem', fontSize: '0.88rem' }}>
                  ⚠️ {error}
                </div>
              )}

              {/* Analyze Button */}
              {!analyzing ? (
                <button
                  id="analyze-resume-btn"
                  className="ra-analyze-btn btn mt-3"
                  onClick={handleAnalyze}
                  disabled={!file || !selectedInternshipId}
                >
                  🔍 Analyze My Resume
                </button>
              ) : (
                <div className="ra-analyzing mt-3">
                  <span className="spinner-border spinner-border-sm" />
                  Scanning resume & matching skills…
                </div>
              )}

              {results && (
                <button
                  className="btn btn-outline-secondary w-100 mt-2"
                  style={{ borderRadius: '12px', fontWeight: 600 }}
                  onClick={handleReset}
                >
                  ↺ Analyze Another Resume
                </button>
              )}
            </div>
          </div>

          {/* ── Right: Results ── */}
          {results && (
            <div className="ra-results">
              {/* Score card */}
              <div className="card mb-3" style={{ borderRadius: '20px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.10)' }}>
                <div style={{ padding: '0.5rem 1.5rem 0', borderBottom: '1px solid #f1f3f5' }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#2c3e50', paddingTop: '1rem' }}>
                    📊 Results for <em>{results.internship?.title}</em>
                  </p>
                </div>

                <ProgressRing percentage={results.matchPercentage} />

                {/* Stats */}
                <div style={{ padding: '0 1.5rem 1rem' }}>
                  <div className="ra-stats-grid">
                    <div className="ra-stat-box">
                      <div className="ra-stat-number" style={{ color: '#10b981' }}>{results.totalMatched}</div>
                      <div className="ra-stat-desc">Matched</div>
                    </div>
                    <div className="ra-stat-box">
                      <div className="ra-stat-number" style={{ color: '#ef4444' }}>{results.missingSkills?.length || 0}</div>
                      <div className="ra-stat-desc">Missing</div>
                    </div>
                    <div className="ra-stat-box">
                      <div className="ra-stat-number" style={{ color: '#3b82f6' }}>{results.additionalSkills?.length || 0}</div>
                      <div className="ra-stat-desc">Extra</div>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <Recommendation
                    text={results.recommendation}
                    percentage={results.matchPercentage}
                  />
                </div>
              </div>

              {/* Skill Breakdown */}
              <div className="card" style={{ borderRadius: '20px', padding: '1.5rem', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
                <h6 style={{ fontWeight: 800, marginBottom: '1.2rem', color: '#2c3e50' }}>🎯 Skill Breakdown</h6>

                {/* Matched */}
                <div className="ra-skills-section">
                  <p className="ra-skills-title" style={{ color: '#065f46' }}>
                    ✅ Matched Skills ({results.matchedSkills?.length || 0})
                  </p>
                  <div className="ra-skill-badges">
                    {results.matchedSkills?.length ? (
                      results.matchedSkills.map((s, i) => (
                        <SkillBadge key={s} skill={s} type="matched" delay={i} />
                      ))
                    ) : (
                      <span className="ra-empty-skills">No matched skills found</span>
                    )}
                  </div>
                </div>

                {/* Missing */}
                {results.missingSkills?.length > 0 && (
                  <div className="ra-skills-section">
                    <p className="ra-skills-title" style={{ color: '#991b1b' }}>
                      ❌ Missing Skills ({results.missingSkills.length})
                    </p>
                    <div className="ra-skill-badges">
                      {results.missingSkills.map((s, i) => (
                        <SkillBadge key={s} skill={s} type="missing" delay={i} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional */}
                {results.additionalSkills?.length > 0 && (
                  <div className="ra-skills-section">
                    <p className="ra-skills-title" style={{ color: '#1e3a8a' }}>
                      ➕ Additional Skills in Your Resume ({results.additionalSkills.length})
                    </p>
                    <div className="ra-skill-badges">
                      {results.additionalSkills.map((s, i) => (
                        <SkillBadge key={s} skill={s} type="extra" delay={i} />
                      ))}
                    </div>
                  </div>
                )}

                <p style={{ fontSize: '0.75rem', color: '#9aa5b8', margin: '0.5rem 0 0', borderTop: '1px solid #f1f3f5', paddingTop: '0.75rem' }}>
                  📄 Resume scanned: {results.resumeWordCount?.toLocaleString()} words extracted
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── How it works (shown only when no results) ── */}
        {!results && (
          <div className="ra-how-it-works mt-4">
            <p className="ra-how-title">⚙️ How it works</p>
            <div className="ra-step">
              <div className="ra-step-num">1</div>
              <div className="ra-step-text">
                <strong>Upload PDF Resume</strong>
                <span>We extract all text from your resume document</span>
              </div>
            </div>
            <div className="ra-step">
              <div className="ra-step-num">2</div>
              <div className="ra-step-text">
                <strong>Select an Internship</strong>
                <span>Choose which internship to match your profile against</span>
              </div>
            </div>
            <div className="ra-step">
              <div className="ra-step-num">3</div>
              <div className="ra-step-text">
                <strong>AI Skill Extraction</strong>
                <span>Our engine identifies 200+ technical &amp; soft skills from your text</span>
              </div>
            </div>
            <div className="ra-step">
              <div className="ra-step-num">4</div>
              <div className="ra-step-text">
                <strong>Get Your Match Score</strong>
                <span>See matched skills, gaps, and a personalised recommendation</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
