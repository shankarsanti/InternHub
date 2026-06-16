import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { crudService } from '../services/crudService';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [internships, setInternships] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // eslint-disable-next-line no-unused-vars
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    fetchAssessments();
    fetchCertificates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Use mock data - get user profile and their applications
      const userProfile = user || { fullName: 'Student', email: 'student@example.com', phone: 'N/A' };
      setProfile(userProfile);

      // Get student's applications with internship details
      const appsRes = await crudService.getStudentApplications(user?.id || 1);
      const studentApps = appsRes.data || [];

      // Map applications to internship-like objects for display
      const enrolledInternships = await Promise.all(
        studentApps.map(async (app) => {
          try {
            const intRes = await crudService.getInternshipById(app.internshipId);
            return {
              id: intRes.data.id,
              title: intRes.data.title,
              companyName: intRes.data.company,
              location: intRes.data.location,
              duration: intRes.data.duration,
              applicationStatus: app.status
            };
          } catch {
            return {
              id: app.internshipId,
              title: `Internship #${app.internshipId}`,
              companyName: 'Unknown',
              location: 'N/A',
              duration: 'N/A',
              applicationStatus: app.status
            };
          }
        })
      );
      setInternships(enrolledInternships);
    } catch (error) {
      setError('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssessments = async () => {
    try {
      const userId = user?.id || 1;
      const response = await crudService.getAssessmentsByStudent(userId);
      setAssessments(response.data || []);
    } catch (error) {
      console.error('Error fetching assessments:', error);
    }
  };

  const fetchCertificates = async () => {
    try {
      // Mock certificates - no backend needed
      setCertificates([]);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    }
  };

  const handleDownloadCertificate = async (certificateId) => {
    alert('Certificate download requires the backend server to be running.');
  };

  const handleSubmitAssessment = async (assessmentId, submissionData) => {
    try {
      await crudService.updateAssessment(assessmentId, { status: 'completed', ...submissionData });
      alert('Assessment submitted successfully');
      fetchAssessments();
    } catch (error) {
      alert('Error submitting assessment');
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="student-dashboard">
      <h1>Student Dashboard</h1>

      {/* Profile Section */}
      <section className="profile-section">
        <h2>Profile</h2>
        {profile && (
          <div className="profile-card">
            <p><strong>Name:</strong> {profile.fullName}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Phone:</strong> {profile.phone}</p>
          </div>
        )}
      </section>

      {/* Internships Section */}
      <section className="internships-section">
        <h2>Enrolled Internships</h2>
        <div className="internships-list">
          {internships.length > 0 ? (
            internships.map(internship => (
              <div key={internship.id} className="internship-card">
                <h3>{internship.title}</h3>
                <p><strong>Company:</strong> {internship.companyName}</p>
                <p><strong>Location:</strong> {internship.location}</p>
                <p><strong>Duration:</strong> {internship.duration}</p>
                <p><strong>Status:</strong> {internship.applicationStatus}</p>
              </div>
            ))
          ) : (
            <p>No enrolled internships yet.</p>
          )}
        </div>
      </section>

      {/* Assessments Section */}
      <section className="assessments-section">
        <h2>Assessments</h2>
        <div className="assessments-list">
          {assessments.length > 0 ? (
            assessments.map(assessment => (
              <div key={assessment.id} className="assessment-card">
                <h3>{assessment.assessmentType}</h3>
                <p><strong>Title:</strong> {assessment.internshipTitle}</p>
                <p><strong>Evaluator:</strong> {assessment.evaluatorName}</p>
                <p><strong>Status:</strong> {assessment.status}</p>
                {assessment.status === 'pending' && (
                  <button onClick={() => handleSubmitAssessment(assessment.id, { comments: 'Submitted' })}>
                    Submit Assessment
                  </button>
                )}
              </div>
            ))
          ) : (
            <p>No assessments available.</p>
          )}
        </div>
      </section>

      {/* Certificates Section */}
      <section className="certificates-section">
        <h2>Certificates</h2>
        <div className="certificates-list">
          {certificates.length > 0 ? (
            certificates.map(certificate => (
              <div key={certificate.id} className="certificate-card">
                <h3>Certificate #{certificate.certificateNumber}</h3>
                <p><strong>Internship:</strong> {certificate.internshipTitle}</p>
                <p><strong>Status:</strong> {certificate.status}</p>
                <button onClick={() => handleDownloadCertificate(certificate.id)}>
                  Download Certificate
                </button>
              </div>
            ))
          ) : (
            <p>No certificates available.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;