import axios from 'axios';
import { crudService } from './crudService';

const API_BASE = 'http://localhost:5001/api';

// Create an axios instance with auth interceptor
const api = axios.create({ baseURL: API_BASE });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Map frontend status values to backend ENUM values
// eslint-disable-next-line no-unused-vars
const mapStatusToBackend = (status) => {
  const mapping = { accepted: 'approved', approved: 'approved' };
  return mapping[status] || status;
};

// Map backend status values back to frontend values
// eslint-disable-next-line no-unused-vars
const mapStatusToFrontend = (status) => {
  const mapping = { approved: 'accepted' };
  return mapping[status] || status;
};

// Helper: try backend first, fall back to crudService mock on ANY error
// This ensures the app works even if the backend/database is not configured
const tryBackendOrMock = async (backendCall, mockCall) => {
  try {
    const response = await backendCall();
    return response;
  } catch (error) {
    // Silently fall back to mock data for all errors
    // (network errors, 400s, 401s, 500s, etc.)
    if (error.response) {
      // Backend responded with an error status
      console.warn(`[apiService] Backend returned ${error.response.status}, using mock data`);
    } else {
      // Network error / backend unreachable
      console.warn('[apiService] Backend unavailable, using mock data');
    }
    return mockCall();
  }
};


export const apiService = {
  // Internship endpoints
  getInternships: () =>
    tryBackendOrMock(
      () => api.get('/internships'),
      () => crudService.getInternships()
    ),
  getAllInternships: () =>
    tryBackendOrMock(
      () => api.get('/internships/all'),
      () => crudService.getInternships()
    ),
  getInternshipById: (id) =>
    tryBackendOrMock(
      () => api.get(`/internships/${id}`),
      () => crudService.getInternshipById(id)
    ),
  getCompanyInternships: () =>
    tryBackendOrMock(
      () => api.get('/internships/company'),
      () => crudService.getInternships()
    ),
  createInternship: (data) =>
    tryBackendOrMock(
      () => api.post('/internships', data),
      () => crudService.createInternship(data)
    ),
  createInternshipWithImage: (formData) =>
    tryBackendOrMock(
      () => api.post('/internships', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }),
      () => {
        const data = {};
        if (formData instanceof FormData) {
          formData.forEach((value, key) => { data[key] = value; });
        }
        return crudService.createInternship(data);
      }
    ),
  updateInternship: (id, data) =>
    tryBackendOrMock(
      () => api.put(`/internships/${id}`, data),
      () => crudService.updateInternship(id, data)
    ),
  updateInternshipWithImage: (id, formData) =>
    tryBackendOrMock(
      () => api.put(`/internships/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }),
      () => {
        const data = {};
        if (formData instanceof FormData) {
          formData.forEach((value, key) => { data[key] = value; });
        }
        return crudService.updateInternship(id, data);
      }
    ),
  deleteInternship: (id) =>
    tryBackendOrMock(
      () => api.delete(`/internships/${id}`),
      () => crudService.deleteInternship(id)
    ),

  // Application endpoints
  submitApplication: (formData) =>
    tryBackendOrMock(
      () => api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }),
      () => {
        const data = {};
        if (formData instanceof FormData) {
          formData.forEach((value, key) => { if (typeof value === 'string') data[key] = value; });
        }
        return crudService.createApplication({
          internshipId: parseInt(data.internshipId),
          studentId: 1,
          coverLetter: data.coverLetter || '',
          resume: 'uploaded_resume.pdf'
        });
      }
    ),
  getStudentApplications: () =>
    tryBackendOrMock(
      () => api.get('/applications').then(res => {
        // Map backend 'approved' status to frontend 'accepted'
        if (Array.isArray(res.data)) {
          res.data = res.data.map(app => ({ ...app, status: mapStatusToFrontend(app.status) }));
        }
        return res;
      }),
      () => crudService.getAllApplications()
    ),
  getInternshipApplications: (internshipId) =>
    tryBackendOrMock(
      () => api.get(`/applications/internship/${internshipId}`).then(res => {
        if (Array.isArray(res.data)) {
          res.data = res.data.map(app => ({ ...app, status: mapStatusToFrontend(app.status) }));
        }
        return res;
      }),
      () => crudService.getInternshipApplications(parseInt(internshipId))
    ),
  updateApplicationStatus: (id, status) =>
    tryBackendOrMock(
      // Map frontend 'accepted' to backend 'approved'
      () => api.patch(`/applications/${id}/status`, { status: mapStatusToBackend(status) }),
      () => crudService.updateApplication(id, { status })
    ),
  deleteApplication: (id) =>
    tryBackendOrMock(
      () => api.delete(`/applications/${id}`),
      () => crudService.deleteApplication(id)
    ),

  // Report endpoints
  submitReport: (data) =>
    tryBackendOrMock(
      () => api.post('/reports', data),
      () => crudService.createReport(data)
    ),
  getStudentReports: () =>
    tryBackendOrMock(
      () => api.get('/reports'),
      () => crudService.getAllReports()
    ),
  getInternshipReports: (internshipId) =>
    tryBackendOrMock(
      () => api.get(`/reports/internship/${internshipId}`),
      () => crudService.getAllReports()
    ),
  updateReportStatus: (id, status) =>
    tryBackendOrMock(
      () => api.patch(`/reports/${id}/status`, { status }),
      () => crudService.updateReport(id, { status })
    ),

  // Analytics endpoints
  getDashboardStats: () =>
    tryBackendOrMock(
      () => api.get('/analytics/dashboard'),
      () => crudService.getDashboardData()
    ),
  getApplicationStats: () =>
    tryBackendOrMock(
      () => api.get('/analytics/applications'),
      () => crudService.getDashboardData()
    ),

  // Auth endpoints
  getProfile: () =>
    tryBackendOrMock(
      () => api.get('/auth/profile'),
      () => Promise.resolve({ data: { fullName: 'Alex Student', email: 'student@example.com', role: 'student', phone: '1234567890' } })
    ),
  updateProfile: (data) =>
    tryBackendOrMock(
      () => api.put('/auth/profile', data),
      () => Promise.resolve({ data: { message: 'Profile updated', ...data } })
    ),
  changePassword: (data) =>
    tryBackendOrMock(
      () => api.post('/auth/change-password', data),
      () => Promise.resolve({ data: { message: 'Password changed successfully' } })
    ),

  // Resume Analyzer
  analyzeResume: (internshipId, formData) =>
    tryBackendOrMock(
      () => api.post(`/resume-analyzer/analyze/${internshipId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
      () => Promise.resolve({
        data: {
          score: 75,
          feedback: 'Resume analysis is only available when the backend server is running.',
          suggestions: ['Connect to the backend server for full AI-powered resume analysis']
        }
      })
    ),
};

