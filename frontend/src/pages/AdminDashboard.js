import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [jobsList, setJobsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.userType !== 'admin') {
      navigate('/');
    } else {
      fetchData();
    }
  }, [user, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, usersRes, jobsRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/admin/jobs')
      ]);
      setAnalytics(analyticsRes.data);
      setUsersList(usersRes.data);
      setJobsList(jobsRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data', error);
      alert('Failed to load dashboard data. Are you an admin?');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        setUsersList(usersList.filter(u => u._id !== userId));
        // Refresh analytics
        const analyticsRes = await api.get('/admin/analytics');
        setAnalytics(analyticsRes.data);
      } catch (error) {
        alert('Failed to delete user');
      }
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to remove this job? (Mark as fake/invalid)')) {
      try {
        await api.delete(`/admin/jobs/${jobId}`);
        setJobsList(jobsList.filter(j => j._id !== jobId));
        // Refresh analytics
        const analyticsRes = await api.get('/admin/analytics');
        setAnalytics(analyticsRes.data);
      } catch (error) {
        alert('Failed to delete job');
      }
    }
  };

  if (loading || !analytics) {
    return <div className="admin-loading">Loading Admin Dashboard...</div>;
  }

  const jobSeekers = usersList.filter(u => u.userType === 'jobSeeker');
  const employers = usersList.filter(u => u.userType === 'employer');

  return (
    <div className="admin-dashboard-container">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
        <button 
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Manage Users
        </button>
        <button 
          className={`admin-tab ${activeTab === 'employers' ? 'active' : ''}`}
          onClick={() => setActiveTab('employers')}
        >
          Manage Employers
        </button>
        <button 
          className={`admin-tab ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          Manage Jobs
        </button>
      </div>

      {activeTab === 'analytics' && (
        <div className="admin-stats">
          <div className="admin-stat-card">
            <h3>Total Users</h3>
            <p className="admin-stat-number">{analytics.totalUsers}</p>
          </div>
          <div className="admin-stat-card">
            <h3>Job Seekers</h3>
            <p className="admin-stat-number">{analytics.totalJobSeekers}</p>
          </div>
          <div className="admin-stat-card">
            <h3>Employers</h3>
            <p className="admin-stat-number">{analytics.totalEmployers}</p>
          </div>
          <div className="admin-stat-card">
            <h3>Total Jobs</h3>
            <p className="admin-stat-number">{analytics.totalJobs}</p>
          </div>
          <div className="admin-stat-card">
            <h3>Applications</h3>
            <p className="admin-stat-number">{analytics.totalApplications}</p>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobSeekers.length > 0 ? jobSeekers.map(user => (
                <tr key={user._id}>
                  <td>{user.fullName || 'N/A'}</td>
                  <td>{user.email}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="admin-btn-delete"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No Job Seekers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'employers' && (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employers.length > 0 ? employers.map(user => (
                <tr key={user._id}>
                  <td>{user.companyName || 'N/A'}</td>
                  <td>{user.email}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="admin-btn-delete"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No Employers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobsList.length > 0 ? jobsList.map(job => (
                <tr key={job._id}>
                  <td>{job.title}</td>
                  <td>{job.company}</td>
                  <td>{job.location}</td>
                  <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="admin-btn-delete"
                      onClick={() => handleDeleteJob(job._id)}
                    >
                      Remove Fake Job
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No Jobs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
