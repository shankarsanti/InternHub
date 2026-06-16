import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import '../styles/attendance.css';

const API = 'http://localhost:5001/api/attendance';

// Mock data for when backend is unavailable
const MOCK_INTERNSHIPS = [
  { id: 1, title: 'Frontend Developer Internship', companyName: 'Tech Corp' },
  { id: 3, title: 'Backend Developer Internship', companyName: 'Tech Corp' }
];

const generateMockHistory = () => {
  const records = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue; // skip weekends
    records.push({
      id: 100 + i, internshipId: 1, internshipTitle: 'Frontend Developer Internship',
      date: d.toISOString().split('T')[0], checkIn: '09:15', checkOut: i > 0 ? '17:30' : null,
      workingHours: i > 0 ? 8.25 : null, status: i > 2 ? 'present' : (i === 2 ? 'late' : 'present')
    });
  }
  return records;
};

let mockHistory = generateMockHistory();
let mockTodayRecords = [];

const tryApi = async (apiCall, mockFallback) => {
  try { return await apiCall(); } catch { return mockFallback(); }
};

const Attendance = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayRecords, setTodayRecords] = useState([]);
  const [history, setHistory] = useState([]);
  const [internships, setInternships] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState('');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-hide toast
  useEffect(() => {
    if (toast) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setToast(null), 3000);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [toast]);

  // Load internships
  const loadInternships = useCallback(async () => {
    const list = await tryApi(
      async () => { const res = await axios.get(`${API}/my-internships`); return res.data.data || []; },
      () => MOCK_INTERNSHIPS
    );
    setInternships(list);
    if (list.length > 0 && !selectedInternship) {
      setSelectedInternship(list[0].id);
    }
  }, [selectedInternship]);

  // Load today's records
  const loadToday = useCallback(async () => {
    const records = await tryApi(
      async () => { const res = await axios.get(`${API}/today`); return res.data.data || []; },
      () => mockTodayRecords
    );
    setTodayRecords(records);
  }, []);

  // Load history
  const loadHistory = useCallback(async () => {
    const records = await tryApi(
      async () => {
        const url = selectedInternship
          ? `${API}/my-history?internshipId=${selectedInternship}&limit=30`
          : `${API}/my-history?limit=30`;
        const res = await axios.get(url);
        return res.data.data || [];
      },
      () => selectedInternship ? mockHistory.filter(r => String(r.internshipId) === String(selectedInternship)) : mockHistory
    );
    setHistory(records);
  }, [selectedInternship]);

  // Load summary
  const loadSummary = useCallback(async () => {
    if (!selectedInternship) return;
    const data = await tryApi(
      async () => { const res = await axios.get(`${API}/my-summary/${selectedInternship}`); return res.data.data || null; },
      () => {
        const hist = mockHistory.filter(r => String(r.internshipId) === String(selectedInternship));
        return { totalDays: hist.length, presentDays: hist.filter(r => r.status === 'present').length, absentDays: 0, lateDays: hist.filter(r => r.status === 'late').length, totalWorkingHours: Math.round(hist.reduce((s, r) => s + (r.workingHours || 0), 0)), attendancePercentage: 95 };
      }
    );
    setSummary(data);
  }, [selectedInternship]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadInternships();
      await loadToday();
      setLoading(false);
    };
    init();
  }, [loadInternships, loadToday]);

  useEffect(() => {
    if (selectedInternship) {
      loadHistory();
      loadSummary();
    }
  }, [selectedInternship, loadHistory, loadSummary]);

  // Get today's record for the selected internship
  const todayRecord = todayRecords.find(r => String(r.internshipId) === String(selectedInternship));

  const hasCheckedIn = !!todayRecord?.checkIn;
  const hasCheckedOut = !!todayRecord?.checkOut;

  // Check-in
  const handleCheckIn = async () => {
    if (!selectedInternship) {
      setToast({ type: 'error', msg: 'Select an internship first' });
      return;
    }
    try {
      await axios.post(`${API}/checkin`, { internshipId: selectedInternship });
      setToast({ type: 'success', msg: '✅ Checked in successfully!' });
    } catch {
      // Mock check-in
      const now = new Date();
      const rec = { id: Date.now(), internshipId: parseInt(selectedInternship), internshipTitle: internships.find(i => String(i.id) === String(selectedInternship))?.title || '', date: now.toISOString().split('T')[0], checkIn: `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`, checkOut: null, workingHours: null, status: 'present' };
      mockTodayRecords = [...mockTodayRecords, rec];
      mockHistory = [rec, ...mockHistory];
      setToast({ type: 'success', msg: '✅ Checked in (demo mode)!' });
    }
    loadToday();
    loadHistory();
  };

  // Check-out
  const handleCheckOut = async () => {
    if (!selectedInternship) return;
    try {
      await axios.post(`${API}/checkout`, { internshipId: selectedInternship });
      setToast({ type: 'success', msg: '✅ Checked out successfully!' });
    } catch {
      // Mock check-out
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
      mockTodayRecords = mockTodayRecords.map(r => String(r.internshipId) === String(selectedInternship) ? { ...r, checkOut: time, workingHours: 8 } : r);
      mockHistory = mockHistory.map((r, i) => i === 0 && String(r.internshipId) === String(selectedInternship) ? { ...r, checkOut: time, workingHours: 8 } : r);
      setToast({ type: 'success', msg: '✅ Checked out (demo mode)!' });
    }
    loadToday();
    loadHistory();
    loadSummary();
  };

  // Format helpers
  const formatTime12 = (timeStr) => {
    if (!timeStr) return '--:--';
    const [h, m] = timeStr.split(':');
    const hr = parseInt(h);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    return `${hr % 12 || 12}:${m} ${ampm}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  const formatHours = (hrs) => {
    if (!hrs && hrs !== 0) return '--';
    return `${hrs}h`;
  };

  const liveTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const liveDate = currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  if (loading) {
    return (
      <div className="att-page">
        <div className="att-empty">
          <p>Loading attendance...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="att-page">
      {/* Header */}
      <div className="att-header">
        <h1>🕐 Daily Attendance</h1>
        <p>Track your check-in, check-out, and working hours</p>
      </div>

      {/* Internship Selector */}
      {internships.length > 0 && (
        <div className="att-toolbar">
          <select
            className="att-select"
            value={selectedInternship}
            onChange={e => setSelectedInternship(e.target.value)}
          >
            {internships.map(i => (
              <option key={i.id} value={i.id}>
                {i.title} — {i.companyName}
              </option>
            ))}
          </select>
        </div>
      )}

      {internships.length === 0 ? (
        <div className="att-empty">
          <div className="att-empty-icon">📋</div>
          <h3>No Active Internships</h3>
          <p>You need an approved internship application to track attendance.</p>
        </div>
      ) : (
        <>
          {/* Check-In / Check-Out Hero */}
          <div className="att-checkin-hero">
            {/* Live Clock + Button */}
            <div className="att-clock-card">
              <div className="att-live-time">{liveTime}</div>
              <div className="att-live-date">{liveDate}</div>

              {!hasCheckedIn ? (
                <button className="att-checkin-btn checkin" onClick={handleCheckIn}>
                  ☀️ Check In
                </button>
              ) : !hasCheckedOut ? (
                <button className="att-checkin-btn checkout" onClick={handleCheckOut}>
                  🌙 Check Out
                </button>
              ) : (
                <button className="att-checkin-btn done" disabled>
                  ✅ Day Completed
                </button>
              )}
            </div>

            {/* Today Status */}
            <div className="att-today-card">
              <div className="att-today-title">Today's Status</div>
              <div className="att-today-row">
                <span className="att-today-label"><span className="icon">☀️</span> Check-In</span>
                <span className={`att-today-value ${hasCheckedIn ? 'success' : ''}`}>
                  {hasCheckedIn ? formatTime12(todayRecord.checkIn) : 'Not yet'}
                </span>
              </div>
              <div className="att-today-row">
                <span className="att-today-label"><span className="icon">🌙</span> Check-Out</span>
                <span className={`att-today-value ${hasCheckedOut ? 'warning' : ''}`}>
                  {hasCheckedOut ? formatTime12(todayRecord.checkOut) : 'Not yet'}
                </span>
              </div>
              <div className="att-today-row">
                <span className="att-today-label"><span className="icon">⏱️</span> Working Hours</span>
                <span className={`att-today-value info`}>
                  {todayRecord?.workingHours ? formatHours(todayRecord.workingHours) : '--'}
                </span>
              </div>
              <div className="att-today-row">
                <span className="att-today-label"><span className="icon">📌</span> Status</span>
                <span className={`att-status-dot ${todayRecord?.status || ''}`} style={{ padding: hasCheckedIn ? undefined : 0, background: hasCheckedIn ? undefined : 'none' }}>
                  {hasCheckedIn
                    ? (todayRecord.status || 'present').charAt(0).toUpperCase() + (todayRecord.status || 'present').slice(1)
                    : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          {summary && summary.totalDays > 0 && (
            <div className="att-stats">
              <div className="att-stat-card present">
                <div className="att-stat-icon">✅</div>
                <p className="att-stat-value">{summary.presentDays || 0}</p>
                <p className="att-stat-label">Present</p>
              </div>
              <div className="att-stat-card absent">
                <div className="att-stat-icon">❌</div>
                <p className="att-stat-value">{summary.absentDays || 0}</p>
                <p className="att-stat-label">Absent</p>
              </div>
              <div className="att-stat-card late">
                <div className="att-stat-icon">⏱️</div>
                <p className="att-stat-value">{summary.lateDays || 0}</p>
                <p className="att-stat-label">Late</p>
              </div>
              <div className="att-stat-card hours">
                <div className="att-stat-icon">🕐</div>
                <p className="att-stat-value">{summary.totalWorkingHours || 0}</p>
                <p className="att-stat-label">Total Hours</p>
              </div>
              <div className="att-stat-card percent">
                <div className="att-stat-icon">📊</div>
                <p className="att-stat-value">{summary.attendancePercentage || 0}%</p>
                <p className="att-stat-label">Attendance</p>
              </div>
            </div>
          )}

          {/* History Table */}
          <div className="att-history">
            <div className="att-history-header">
              <h3>📅 Attendance History</h3>
            </div>

            {history.length === 0 ? (
              <div className="att-empty">
                <div className="att-empty-icon">📋</div>
                <h3>No Records Yet</h3>
                <p>Your attendance records will appear here after your first check-in</p>
              </div>
            ) : (
              <table className="att-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Internship</th>
                    <th>Check-In</th>
                    <th>Check-Out</th>
                    <th>Working Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((rec, i) => (
                    <tr key={rec.id || i}>
                      <td>{formatDate(rec.date)}</td>
                      <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>{rec.internshipTitle}</td>
                      <td className="att-time-cell">{formatTime12(rec.checkIn)}</td>
                      <td className="att-time-cell">{formatTime12(rec.checkOut)}</td>
                      <td className="att-hours-cell">{formatHours(rec.workingHours)}</td>
                      <td>
                        <span className={`att-status-dot ${rec.status}`}>
                          {rec.status ? rec.status.charAt(0).toUpperCase() + rec.status.slice(1) : '--'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`att-toast ${toast.type}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default Attendance;
