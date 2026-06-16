import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../styles/certificate.css';

const MOCK_CERTS = [
  { id: 1, certificateNumber: 'CERT-2025-FE-001', internshipTitle: 'Frontend Developer Internship', companyAdmin: 'Tech Corp', status: 'issued', issueLevel: 'distinction', issuanceDate: '2025-08-31', expiryDate: null, internshipDuration: '3 months' },
  { id: 2, certificateNumber: 'CERT-2025-BE-002', internshipTitle: 'Backend Developer Internship', companyAdmin: 'Tech Corp', status: 'generated', issueLevel: 'merit', issuanceDate: '2025-09-15', expiryDate: null, internshipDuration: '3 months' }
];

const Certificate = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [previewCert, setPreviewCert] = useState(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyNumber, setVerifyNumber] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const itemsPerPage = 6;

  const fetchCertificates = useCallback(async () => {
    if (!user?.id) return;
    if (user.role !== 'student') { setCertificates([]); return; }
    setLoading(true);
    setError('');
    try {
      const url = `http://localhost:5001/api/certificates/student/${user.id}`;
      const response = await axios.get(url);
      setCertificates(response.data.data || response.data || []);
    } catch {
      console.warn('Using mock certificate data');
      setCertificates(MOCK_CERTS);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  // Download PDF
  const handleDownload = async (id, certificateNumber) => {
    try {
      const response = await axios.get(
        `http://localhost:5001/api/certificates/download/${id}`,
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Certificate-${certificateNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Certificate download requires the backend server. This is a demo preview.');
    }
  };

  // Verify certificate
  const handleVerify = async () => {
    if (!verifyNumber.trim()) return;
    setVerifyLoading(true);
    setVerifyResult(null);
    try {
      const response = await axios.get(
        `http://localhost:5001/api/certificates/number/${verifyNumber.trim()}`
      );
      if (response.data?.data) {
        setVerifyResult({ success: true, data: response.data.data });
      }
    } catch {
      // Mock verify
      const found = MOCK_CERTS.find(c => c.certificateNumber === verifyNumber.trim());
      if (found) {
        setVerifyResult({ success: true, data: { ...found, studentName: user?.fullName || 'Student' } });
      } else {
        setVerifyResult({ success: false, message: 'Certificate not found. Try: CERT-2025-FE-001' });
      }
    }
    setVerifyLoading(false);
  };

  // Filter and search
  const filteredCertificates = certificates.filter(c => {
    const statusMatch = filterStatus === 'all' || c.status === filterStatus;
    const searchMatch = searchTerm === '' ||
      c.certificateNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.internshipTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    return statusMatch && searchMatch;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentCertificates = filteredCertificates.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredCertificates.length / itemsPerPage);

  // Stats
  const stats = {
    total: certificates.length,
    issued: certificates.filter(c => c.status === 'issued').length,
    distinction: certificates.filter(c => c.issueLevel === 'distinction').length,
    merit: certificates.filter(c => c.issueLevel === 'merit').length
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadgeClass = (status) => {
    const map = {
      issued: 'cert-badge-issued',
      generated: 'cert-badge-generated',
      expired: 'cert-badge-expired',
      revoked: 'cert-badge-revoked'
    };
    return map[status] || 'cert-badge-generated';
  };

  const getLevelBadgeClass = (level) => {
    const map = {
      standard: 'cert-badge-standard',
      merit: 'cert-badge-merit',
      distinction: 'cert-badge-distinction'
    };
    return map[level] || 'cert-badge-standard';
  };

  const getLevelLabel = (level) => {
    const map = {
      standard: '★ Standard',
      merit: '★★ Merit',
      distinction: '★★★ Distinction'
    };
    return map[level] || '★ Standard';
  };

  return (
    <div className="cert-page">
      {/* Hero Section */}
      <div className="cert-hero">
        <div className="cert-hero-content">
          <div className="cert-hero-top">
            <div className="cert-hero-icon">🏆</div>
            <div className="cert-hero-title">
              <h1>My Certificates</h1>
              <p>Internship completion certificates earned through your hard work</p>
            </div>
          </div>

          <div className="cert-stats-row">
            <div className="cert-stat-card">
              <div className="cert-stat-icon gold">📜</div>
              <div className="cert-stat-info">
                <h3>{stats.total}</h3>
                <p>Total Certificates</p>
              </div>
            </div>
            <div className="cert-stat-card">
              <div className="cert-stat-icon green">✅</div>
              <div className="cert-stat-info">
                <h3>{stats.issued}</h3>
                <p>Active & Issued</p>
              </div>
            </div>
            <div className="cert-stat-card">
              <div className="cert-stat-icon purple">🎖️</div>
              <div className="cert-stat-info">
                <h3>{stats.merit}</h3>
                <p>Merit Awards</p>
              </div>
            </div>
            <div className="cert-stat-card">
              <div className="cert-stat-icon blue">🌟</div>
              <div className="cert-stat-info">
                <h3>{stats.distinction}</h3>
                <p>Distinctions</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="cert-content">
        {error && (
          <div className="cert-error">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Toolbar */}
        <div className="cert-toolbar">
          <div className="cert-search-box">
            <span className="cert-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by certificate number or internship..."
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            className="cert-filter-select"
            value={filterStatus}
            onChange={e => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Status</option>
            <option value="issued">Issued</option>
            <option value="generated">Generated</option>
            <option value="expired">Expired</option>
            <option value="revoked">Revoked</option>
          </select>

          <button
            className="cert-verify-btn"
            onClick={() => {
              setShowVerifyModal(true);
              setVerifyResult(null);
              setVerifyNumber('');
            }}
          >
            <span>🔐</span> Verify Certificate
          </button>
        </div>

        {/* Certificate Grid */}
        {loading ? (
          <div className="cert-loading">
            <div className="cert-loading-spinner"></div>
            <p>Loading your certificates...</p>
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="cert-empty">
            <div className="cert-empty-icon">📄</div>
            <h3>No Certificates Found</h3>
            <p>
              {certificates.length === 0
                ? 'Complete your internship and get your report approved to receive your certificate automatically.'
                : 'No certificates match your current filters. Try adjusting your search.'}
            </p>
          </div>
        ) : (
          <>
            <div className="cert-grid">
              {currentCertificates.map(cert => (
                <div key={cert.id} className="cert-card">
                  <div className="cert-card-accent"></div>
                  <div className="cert-card-body">
                    <div className="cert-card-header">
                      <h3 className="cert-card-title">
                        {cert.internshipTitle || 'Internship Certificate'}
                      </h3>
                      <div className="cert-card-badges">
                        <span className={`cert-badge ${getStatusBadgeClass(cert.status)}`}>
                          {cert.status}
                        </span>
                        <span className={`cert-badge ${getLevelBadgeClass(cert.issueLevel)}`}>
                          {getLevelLabel(cert.issueLevel)}
                        </span>
                      </div>
                    </div>

                    <div className="cert-card-details">
                      <div className="cert-detail-row">
                        <span className="cert-detail-label">Certificate No.</span>
                        <span className="cert-detail-value">{cert.certificateNumber}</span>
                      </div>
                      <div className="cert-detail-row">
                        <span className="cert-detail-label">Issued Date</span>
                        <span className="cert-detail-value">{formatDate(cert.issuanceDate)}</span>
                      </div>
                      {cert.expiryDate && (
                        <div className="cert-detail-row">
                          <span className="cert-detail-label">Expiry Date</span>
                          <span className="cert-detail-value">{formatDate(cert.expiryDate)}</span>
                        </div>
                      )}
                      {cert.internshipDuration && (
                        <div className="cert-detail-row">
                          <span className="cert-detail-label">Duration</span>
                          <span className="cert-detail-value">{cert.internshipDuration}</span>
                        </div>
                      )}
                    </div>

                    <div className="cert-card-actions">
                      <button
                        className="cert-btn cert-btn-preview"
                        onClick={() => setPreviewCert(cert)}
                      >
                        👁️ Preview
                      </button>
                      <button
                        className="cert-btn cert-btn-download"
                        onClick={() => handleDownload(cert.id, cert.certificateNumber)}
                      >
                        📥 Download PDF
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="cert-pagination">
                <button
                  className="cert-page-btn"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                  <button
                    key={num}
                    className={`cert-page-btn ${num === currentPage ? 'active' : ''}`}
                    onClick={() => setCurrentPage(num)}
                  >
                    {num}
                  </button>
                ))}
                <button
                  className="cert-page-btn"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div className="cert-modal-overlay" onClick={() => setPreviewCert(null)}>
          <div className="cert-modal" onClick={e => e.stopPropagation()}>
            <button className="cert-modal-close" onClick={() => setPreviewCert(null)}>✕</button>

            <div className="cert-preview">
              {/* Border */}
              <div className="cert-preview-border"></div>
              
              {/* Corner decorations */}
              <div className="cert-corner cert-corner-tl"></div>
              <div className="cert-corner cert-corner-tr"></div>
              <div className="cert-corner cert-corner-bl"></div>
              <div className="cert-corner cert-corner-br"></div>

              {/* Content */}
              <div className="cert-preview-content">
                <div className="cert-preview-star">✦</div>
                <h2 className="cert-preview-title">Certificate</h2>
                <p className="cert-preview-subtitle">of Completion</p>

                <div className="cert-preview-divider">
                  <div className="cert-preview-divider-line"></div>
                  <div className="cert-preview-divider-diamond"></div>
                  <div className="cert-preview-divider-line"></div>
                </div>

                <p className="cert-preview-certify">This is to certify that</p>

                <h3 className="cert-preview-name">
                  {user?.fullName || 'Student Name'}
                </h3>

                <p className="cert-preview-desc">
                  has successfully completed the internship program
                </p>

                <h4 className="cert-preview-internship">
                  "{previewCert.internshipTitle || 'Internship Program'}"
                </h4>

                <p className="cert-preview-company">
                  {previewCert.companyAdmin ? `at ${previewCert.companyAdmin}` : ''}
                </p>

                {previewCert.internshipDuration && (
                  <p className="cert-preview-duration">
                    Duration: {previewCert.internshipDuration}
                  </p>
                )}

                <span className={`cert-preview-level-badge cert-preview-level-${previewCert.issueLevel || 'standard'}`}>
                  {getLevelLabel(previewCert.issueLevel)}
                </span>

                {/* Seal */}
                <div className="cert-preview-seal">
                  <span className="cert-preview-seal-star">✦</span>
                </div>

                {/* Meta */}
                <div className="cert-preview-meta">
                  <span>No: {previewCert.certificateNumber}</span>
                  <span>Issued: {formatDate(previewCert.issuanceDate)}</span>
                  <span>{(previewCert.issueLevel || 'standard').charAt(0).toUpperCase() + (previewCert.issueLevel || 'standard').slice(1)}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="cert-modal-actions">
              <button
                className="cert-modal-btn cert-modal-btn-download"
                onClick={() => handleDownload(previewCert.id, previewCert.certificateNumber)}
              >
                📥 Download PDF
              </button>
              <button
                className="cert-modal-btn cert-modal-btn-close"
                onClick={() => setPreviewCert(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verify Certificate Modal */}
      {showVerifyModal && (
        <div className="cert-modal-overlay" onClick={() => setShowVerifyModal(false)}>
          <div className="cert-verify-modal-content" onClick={e => e.stopPropagation()}>
            <button
              className="cert-modal-close"
              onClick={() => setShowVerifyModal(false)}
            >
              ✕
            </button>

            <h2>🔐 Verify Certificate</h2>
            <p>Enter a certificate number to verify its authenticity</p>

            <div className="cert-verify-input-group">
              <input
                type="text"
                placeholder="e.g. CERT-1234567890-5678"
                value={verifyNumber}
                onChange={e => setVerifyNumber(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleVerify()}
              />
              <button onClick={handleVerify} disabled={verifyLoading}>
                {verifyLoading ? '...' : 'Verify'}
              </button>
            </div>

            {verifyResult && (
              <div className={`cert-verify-result ${verifyResult.success ? 'success' : 'error'}`}>
                {verifyResult.success ? (
                  <>
                    <h4>✅ Certificate Verified</h4>
                    <p>
                      Issued to <strong>{verifyResult.data.studentName}</strong> for{' '}
                      <strong>{verifyResult.data.internshipTitle}</strong>
                      {verifyResult.data.issuanceDate && ` on ${formatDate(verifyResult.data.issuanceDate)}`}
                    </p>
                  </>
                ) : (
                  <>
                    <h4>❌ Not Found</h4>
                    <p>{verifyResult.message}</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Certificate;
