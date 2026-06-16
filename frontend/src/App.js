import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import CompanyHome from './pages/CompanyHome';
import CompanyProfile from './pages/CompanyProfile';
import CompanyApplications from './pages/CompanyApplications';
import CompanyAttendance from './pages/CompanyAttendance';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminInternships from './pages/AdminInternships';
import AdminApplications from './pages/AdminApplications';
import AdminReports from './pages/AdminReports';
import InternshipList from './pages/InternshipList';
import InternshipDetail from './pages/InternshipDetail';
import CreateInternship from './pages/CreateInternship';
import EditInternship from './pages/EditInternship';
import MyApplications from './pages/MyApplications';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import StudentPage from './pages/StudentPage';
import Unauthorized from './pages/Unauthorized';
import SystemFlow from './pages/SystemFlow';
import Assessment from './pages/Assessment';
import Attendance from './pages/Attendance';
import Certificate from './pages/Certificate';
import MyPerformance from './pages/MyPerformance';
import PerformanceEvaluation from './pages/PerformanceEvaluation';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import Chat from './pages/Chat';
import Interviews from './pages/Interviews';
import Tasks from './pages/Tasks';
import CompanyTasks from './pages/CompanyTasks';
import AdminAnnouncements from './pages/AdminAnnouncements';
import Announcements from './pages/Announcements';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  if (requiredRole && requiredRole.length > 0) {
    if (!user.role || !requiredRole.includes(user.role)) {
      return <Navigate to="/unauthorized" />;
    }
  }

  return children;
};

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="app-shell">
        <Header />
        <div className="app-body">
          {user && <div className="sidebar-sticky-wrapper"><Sidebar /></div>}
          <main className="app-main">
            <Routes>
              {/* Public routes - available to all */}
              <Route path="/" element={<Home />} />
              <Route path="/internships" element={<InternshipList />} />

              {!user ? (
                <>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </>
              ) : (
                <>
                  {/* Student routes */}
                  <Route path="/dashboard" element={<ProtectedRoute requiredRole={['student']}><Dashboard /></ProtectedRoute>} />
                  <Route path="/student-hub" element={<ProtectedRoute requiredRole={['student']}><StudentPage /></ProtectedRoute>} />
                  <Route path="/my-applications" element={<ProtectedRoute requiredRole={['student']}><MyApplications /></ProtectedRoute>} />
                  <Route path="/my-performance" element={<ProtectedRoute requiredRole={['student']}><MyPerformance /></ProtectedRoute>} />
                  <Route path="/attendance" element={<ProtectedRoute requiredRole={['student']}><Attendance /></ProtectedRoute>} />
                  <Route path="/assessment" element={<ProtectedRoute requiredRole={['student']}><Assessment /></ProtectedRoute>} />
                  <Route path="/certificate" element={<ProtectedRoute requiredRole={['student']}><Certificate /></ProtectedRoute>} />
                  <Route path="/resume-analyzer" element={<ProtectedRoute requiredRole={['student']}><ResumeAnalyzer /></ProtectedRoute>} />
                  <Route path="/tasks" element={<ProtectedRoute requiredRole={['student']}><Tasks /></ProtectedRoute>} />

                  {/* Company routes */}
                  <Route path="/company-dashboard" element={<ProtectedRoute requiredRole={['company']}><CompanyDashboard /></ProtectedRoute>} />
                  <Route path="/company-home" element={<ProtectedRoute requiredRole={['company']}><CompanyHome /></ProtectedRoute>} />
                  <Route path="/company-profile" element={<ProtectedRoute requiredRole={['company']}><CompanyProfile /></ProtectedRoute>} />
                  <Route path="/company-applications" element={<ProtectedRoute requiredRole={['company']}><CompanyApplications /></ProtectedRoute>} />
                  <Route path="/company-attendance" element={<ProtectedRoute requiredRole={['company']}><CompanyAttendance /></ProtectedRoute>} />
                  <Route path="/company-performance" element={<ProtectedRoute requiredRole={['company']}><PerformanceEvaluation /></ProtectedRoute>} />
                  <Route path="/company-tasks" element={<ProtectedRoute requiredRole={['company']}><CompanyTasks /></ProtectedRoute>} />

                  {/* Admin routes */}
                  <Route path="/admin-dashboard" element={<ProtectedRoute requiredRole={['admin']}><AdminDashboard /></ProtectedRoute>} />
                  <Route path="/admin/users" element={<ProtectedRoute requiredRole={['admin']}><AdminUsers /></ProtectedRoute>} />
                  <Route path="/admin/internships" element={<ProtectedRoute requiredRole={['admin']}><AdminInternships /></ProtectedRoute>} />
                  <Route path="/admin/applications" element={<ProtectedRoute requiredRole={['admin']}><AdminApplications /></ProtectedRoute>} />
                  <Route path="/admin/reports" element={<ProtectedRoute requiredRole={['admin']}><AdminReports /></ProtectedRoute>} />
                  <Route path="/system-flow" element={<ProtectedRoute requiredRole={['admin']}><SystemFlow /></ProtectedRoute>} />
                  <Route path="/admin/announcements" element={<ProtectedRoute requiredRole={['admin']}><AdminAnnouncements /></ProtectedRoute>} />

                  {/* Shared routes */}
                  <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/chat" element={<ProtectedRoute requiredRole={['student', 'company']}><Chat /></ProtectedRoute>} />
                  <Route path="/interviews" element={<ProtectedRoute requiredRole={['student', 'company']}><Interviews /></ProtectedRoute>} />
                  <Route path="/announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />

                  {/* Internship routes - order matters: create/edit before :id */}
                  <Route path="/internships/create" element={<ProtectedRoute requiredRole={['company', 'admin']}><CreateInternship /></ProtectedRoute>} />
                  <Route path="/internships/:id/edit" element={<ProtectedRoute requiredRole={['company', 'admin']}><EditInternship /></ProtectedRoute>} />
                  <Route path="/internships/:id" element={<ProtectedRoute><InternshipDetail /></ProtectedRoute>} />

                  <Route path="/unauthorized" element={<Unauthorized />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </>
              )}
            </Routes>
          </main>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
