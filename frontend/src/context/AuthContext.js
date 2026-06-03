import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      loadUserData();
    } else {
      setLoading(false);
    }
    loadJobs();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      await loadApplications();
    } catch (error) {
      console.error('Error loading user data:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const loadJobs = async () => {
    try {
      const response = await api.get('/jobs');
      setJobs(response.data);
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const loadApplications = async () => {
    try {
      const response = await api.get('/applications');
      setApplications(response.data);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      await loadApplications();
      return { success: true, user };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const { confirmPassword, ...data } = userData;
      const response = await api.post('/auth/register', data);
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      await loadApplications();
      return { success: true, user };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    setApplications([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/users/profile', profileData);
      const updatedUser = response.data.user;
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Profile update failed' 
      };
    }
  };

  const addJob = async (jobData) => {
    try {
      const response = await api.post('/jobs', jobData);
      const newJob = response.data;
      setJobs([...jobs, newJob]);
      return newJob;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create job');
    }
  };

  const updateJob = async (jobId, jobData) => {
    try {
      const response = await api.put(`/jobs/${jobId}`, jobData);
      const updatedJob = response.data;
      setJobs(jobs.map(job => job._id === jobId ? updatedJob : job));
      return updatedJob;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update job');
    }
  };

  const deleteJob = async (jobId) => {
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(jobs.filter(job => job._id !== jobId));
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete job');
    }
  };

  const applyForJob = async (jobId, applicationData) => {
    try {
      const response = await api.post('/applications', {
        jobId,
        ...applicationData
      });
      const newApplication = response.data;
      setApplications([...applications, newApplication]);
      return newApplication;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to apply for job');
    }
  };

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      const response = await api.put(`/applications/${applicationId}/status`, { status });
      const updatedApplication = response.data;
      setApplications(applications.map(app => 
        app._id === applicationId ? updatedApplication : app
      ));
      return updatedApplication;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update application status');
    }
  };

  const scheduleInterview = async (applicationId, interviewData) => {
    try {
      const response = await api.put(`/applications/${applicationId}/interview`, interviewData);
      const updatedApplication = response.data;
      setApplications(applications.map(app => 
        app._id === applicationId ? updatedApplication : app
      ));
      return updatedApplication;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to schedule interview');
    }
  };

  const value = {
    user,
    jobs,
    applications,
    loading,
    login,
    register,
    logout,
    updateProfile,
    addJob,
    updateJob,
    deleteJob,
    applyForJob,
    updateApplicationStatus,
    scheduleInterview,
    loadJobs,
    loadApplications
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
