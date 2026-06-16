import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// Demo users for mock login (no backend required)
const DEMO_USERS = {
  'student@example.com': {
    id: 1, fullName: 'Alice Johnson', email: 'student@example.com', role: 'student',
    phone: '+1-555-0101', university: 'MIT', major: 'Computer Science',
    skills: ['React', 'Node.js', 'MongoDB', 'Python'], gpa: 3.8
  },
  'company@example.com': {
    id: 101, fullName: 'Tech Corp', email: 'company@example.com', role: 'company',
    phone: '+1-555-1001', industry: 'Software Development', companySize: '500-1000',
    website: 'https://techcorp.com', location: 'San Francisco, CA'
  },
  'admin@internhub.com': {
    id: 201, fullName: 'Admin User', email: 'admin@internhub.com', role: 'admin',
    phone: '+1-555-2001', department: 'Administration'
  },
  'admin@example.com': {
    id: 201, fullName: 'Admin User', email: 'admin@example.com', role: 'admin',
    phone: '+1-555-2001', department: 'Administration'
  }
};

const DEMO_PASSWORD = 'password123';
const API_BASE = 'http://localhost:5001/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`${API_BASE}/auth/profile`);
      console.log('Fetched user profile:', response.data);
      setUser(response.data);
      localStorage.setItem('userRole', response.data.role);
      localStorage.setItem('userData', JSON.stringify(response.data));
    } catch (error) {
      console.warn('Backend unavailable, restoring from localStorage');
      // Restore user from localStorage (mock fallback)
      const storedUser = localStorage.getItem('userData');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          localStorage.setItem('userRole', parsed.role);
        } catch {
          logout();
        }
      } else {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    // Try backend first
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, { email, password });
      const { token: serverToken, user: serverUser } = response.data;
      console.log('Login successful (backend) - User:', serverUser);
      setToken(serverToken);
      setUser(serverUser);
      localStorage.setItem('token', serverToken);
      localStorage.setItem('userRole', serverUser.role);
      localStorage.setItem('userData', JSON.stringify(serverUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${serverToken}`;
      return { success: true, user: serverUser };
    } catch (backendError) {
      console.warn('Backend login failed, trying mock login:', backendError.message);

      // Mock login fallback
      const normalizedEmail = email.toLowerCase().trim();
      const demoUser = DEMO_USERS[normalizedEmail];

      if (demoUser && password === DEMO_PASSWORD) {
        // Generate a mock JWT token
        const mockToken = 'mock-jwt-' + btoa(JSON.stringify({ userId: demoUser.id, role: demoUser.role, email: demoUser.email }));
        console.log('Mock login successful - User:', demoUser);
        setToken(mockToken);
        setUser(demoUser);
        localStorage.setItem('token', mockToken);
        localStorage.setItem('userRole', demoUser.role);
        localStorage.setItem('userData', JSON.stringify(demoUser));
        localStorage.setItem('user', JSON.stringify(demoUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${mockToken}`;
        return { success: true, user: demoUser };
      }

      // Neither backend nor mock matched
      return { 
        success: false, 
        error: backendError.code === 'ERR_NETWORK' 
          ? 'Backend server not running. Use demo credentials: student@example.com / company@example.com / admin@internhub.com (password: password123)'
          : backendError.response?.data?.error || 'Invalid email or password'
      };
    }
  };

  const register = async (formData) => {
    try {
      const response = await axios.post(`${API_BASE}/auth/register`, formData);
      const serverUser = response.data?.user;
      return { success: true, user: serverUser };
    } catch (error) {
      // Mock register fallback
      if (error.code === 'ERR_NETWORK') {
        const mockUser = {
          id: Date.now(),
          fullName: formData.fullName,
          email: formData.email,
          role: formData.role || 'student',
          phone: formData.phone || ''
        };
        // Add to demo users for this session
        DEMO_USERS[formData.email.toLowerCase()] = mockUser;
        return { success: true, user: mockUser, message: 'Registered in demo mode (data will reset on page refresh)' };
      }
      console.error('Register error:', error.response || error.message || error);
      const serverData = error.response?.data;
      const serverError = serverData?.error || serverData || error.message;
      return { success: false, error: typeof serverError === 'string' ? serverError : JSON.stringify(serverError) };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('userData', JSON.stringify(newUser));
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
