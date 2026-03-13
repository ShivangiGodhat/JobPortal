import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user, jobs, applications, addJob, updateJob, deleteJob, updateApplicationStatus, loadJobs, loadApplications } = useAuth();
  const navigate = useNavigate();
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    company: '',
    location: '',
    type: 'Full-time',
    salary: '',
    description: '',
    requirements: ''
  });

  useEffect(() => {
    if (user) {
      loadJobs();
      loadApplications();
    }
  }, [user, loadJobs, loadApplications]);

  if (!user) {
    navigate('/login');
    return null;
  }

  const userJobs = user.userType === 'employer' 
    ? jobs.filter(job => job.employerId?._id === user._id || job.employerId === user._id)
    : [];

  const userApplications = user.userType === 'jobSeeker'
    ? applications.filter(app => {
        const seekerId = app.jobSeekerId?._id || app.jobSeekerId;
        return seekerId === user._id;
      })
    : [];

  const employerApplications = user.userType === 'employer'
    ? applications.filter(app => {
        const job = jobs.find(j => (j._id || j.id) === (app.jobId?._id || app.jobId));
        if (!job) return false;
        const employerId = job.employerId?._id || job.employerId;
        return employerId === user._id;
      })
    : [];

  const handleJobFormChange = (e) => {
    const { name, value } = e.target;
    setJobFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingJob) {
        await updateJob(editingJob._id || editingJob.id, jobFormData);
        setEditingJob(null);
      } else {
        await addJob(jobFormData);
      }
      
      setJobFormData({
        title: '',
        company: '',
        location: '',
        type: 'Full-time',
        salary: '',
        description: '',
        requirements: ''
      });
      setShowJobForm(false);
      loadJobs();
    } catch (error) {
      alert(error.message || 'Failed to save job');
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setJobFormData({
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      salary: job.salary,
      description: job.description,
      requirements: job.requirements
    });
    setShowJobForm(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      try {
        await deleteJob(jobId);
        loadJobs();
      } catch (error) {
        alert(error.message || 'Failed to delete job');
      }
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await updateApplicationStatus(applicationId, newStatus);
      loadApplications();
    } catch (error) {
      alert(error.message || 'Failed to update status');
    }
  };

  if (user.userType === 'jobSeeker') {
    return (
      <div className="dashboard-container">
        <div className="container">
          <h1>Job Seeker Dashboard</h1>
          
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Applied Jobs</h3>
              <p className="stat-number">{userApplications.length}</p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number">
                {userApplications.filter(app => app.status === 'Pending').length}
              </p>
            </div>
            <div className="stat-card">
              <h3>Accepted</h3>
              <p className="stat-number">
                {userApplications.filter(app => app.status === 'Accepted').length}
              </p>
            </div>
          </div>

          <div className="dashboard-section">
            <div className="section-header">
              <h2>My Applications</h2>
              <Link to="/profile" className="btn btn-secondary">Update Profile</Link>
            </div>

            {userApplications.length > 0 ? (
              <div className="applications-list">
                {userApplications.map(application => {
                  const job = application.jobId || jobs.find(j => (j._id || j.id) === (application.jobId?._id || application.jobId));
                  if (!job) return null;
                  
                  return (
                    <div key={application._id || application.id} className="application-card">
                      <div className="application-header">
                        <div>
                          <h3>{job.title}</h3>
                          <p className="application-company">{job.company}</p>
                        </div>
                        <span className={`status-badge status-${application.status.toLowerCase()}`}>
                          {application.status}
                        </span>
                      </div>
                      <p className="application-location">📍 {job.location}</p>
                      <p className="application-date">Applied: {new Date(application.appliedDate).toLocaleDateString()}</p>
                      <Link to={`/jobs/${job._id || job.id}`} className="btn btn-small">View Job</Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <p>You haven't applied for any jobs yet.</p>
                <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="container">
        <h1>Employer Dashboard</h1>
        
        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>Job Postings</h3>
            <p className="stat-number">{userJobs.length}</p>
          </div>
          <div className="stat-card">
            <h3>Applications</h3>
            <p className="stat-number">{employerApplications.length}</p>
          </div>
          <div className="stat-card">
            <h3>Pending Review</h3>
            <p className="stat-number">
              {employerApplications.filter(app => app.status === 'Pending').length}
            </p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>My Job Postings</h2>
            <button
              onClick={() => {
                setShowJobForm(!showJobForm);
                setEditingJob(null);
                setJobFormData({
                  title: '',
                  company: '',
                  location: '',
                  type: 'Full-time',
                  salary: '',
                  description: '',
                  requirements: ''
                });
              }}
              className="btn btn-primary"
            >
              {showJobForm ? 'Cancel' : '+ Post New Job'}
            </button>
          </div>

          {showJobForm && (
            <div className="job-form-card">
              <h3>{editingJob ? 'Edit Job' : 'Create New Job Posting'}</h3>
              <form onSubmit={handleJobSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="title">Job Title</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={jobFormData.title}
                      onChange={handleJobFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="company">Company Name</label>
                    <input
                      type="text"
                      id="company"
                      name="company"
                      value={jobFormData.company}
                      onChange={handleJobFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="location">Location</label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={jobFormData.location}
                      onChange={handleJobFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="type">Job Type</label>
                    <select
                      id="type"
                      name="type"
                      value={jobFormData.type}
                      onChange={handleJobFormChange}
                      required
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="salary">Salary Range</label>
                  <input
                    type="text"
                    id="salary"
                    name="salary"
                    value={jobFormData.salary}
                    onChange={handleJobFormChange}
                    placeholder="e.g., $80,000 - $100,000"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">Job Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={jobFormData.description}
                    onChange={handleJobFormChange}
                    rows="4"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="requirements">Requirements</label>
                  <textarea
                    id="requirements"
                    name="requirements"
                    value={jobFormData.requirements}
                    onChange={handleJobFormChange}
                    rows="3"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  {editingJob ? 'Update Job' : 'Post Job'}
                </button>
              </form>
            </div>
          )}

          {userJobs.length > 0 ? (
            <div className="jobs-list">
              {userJobs.map(job => (
                <div key={job._id || job.id} className="job-card">
                  <div className="job-card-header">
                    <div>
                      <h3>{job.title}</h3>
                      <p className="job-company">{job.company}</p>
                    </div>
                    <div className="job-actions">
                      <button
                        onClick={() => handleEditJob(job)}
                        className="btn btn-small btn-secondary"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job._id || job.id)}
                        className="btn btn-small btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="job-location">📍 {job.location}</p>
                  <p className="job-type">💼 {job.type}</p>
                  <Link to={`/jobs/${job._id || job.id}`} className="btn btn-small">View Details</Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>You haven't posted any jobs yet. Create your first job posting!</p>
            </div>
          )}
        </div>

        <div className="dashboard-section">
          <h2>Job Applications</h2>
          {employerApplications.length > 0 ? (
            <div className="applications-list">
              {employerApplications.map(application => {
                const job = application.jobId || jobs.find(j => (j._id || j.id) === (application.jobId?._id || application.jobId));
                if (!job) return null;
                const jobSeeker = application.jobSeekerId || {};
                
                return (
                  <div key={application._id || application.id} className="application-card">
                    <div className="application-header">
                      <div>
                        <h3>{jobSeeker.fullName || 'Job Seeker'}</h3>
                        <p className="application-job">Applied for: {job.title}</p>
                        <p className="application-email">{jobSeeker.email || ''}</p>
                      </div>
                      <select
                        value={application.status}
                        onChange={(e) => handleStatusChange(application._id || application.id, e.target.value)}
                        className={`status-select status-${application.status.toLowerCase()}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                    {application.coverLetter && (
                      <div className="application-cover-letter">
                        <strong>Cover Letter:</strong>
                        <p>{application.coverLetter}</p>
                      </div>
                    )}
                    <p className="application-date">Applied: {new Date(application.appliedDate).toLocaleDateString()}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p>No applications received yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
