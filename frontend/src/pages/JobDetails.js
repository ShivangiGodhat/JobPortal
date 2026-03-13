import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/JobDetails.css';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, applyForJob, applications, loadApplications } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: ''
  });
  const [applicationSuccess, setApplicationSuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/jobs/${id}`);
        setJob(response.data);
      } catch (error) {
        console.error('Error fetching job:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
    if (user) {
      loadApplications();
    }
  }, [id, user, loadApplications]);

  if (loading) {
    return (
      <div className="job-details-container">
        <div className="container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="job-details-container">
        <div className="container">
          <p>Job not found</p>
          <Link to="/jobs" className="btn btn-primary">Back to Jobs</Link>
        </div>
      </div>
    );
  }

  const hasApplied = user && applications.some(
    app => {
      const jobId = app.jobId?._id || app.jobId;
      return jobId === (job._id || job.id) && (app.jobSeekerId?._id || app.jobSeekerId) === user._id;
    }
  );

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.userType !== 'jobSeeker') {
      alert('Only job seekers can apply for jobs');
      return;
    }

    try {
      await applyForJob(job._id || job.id, applicationData);
      setApplicationSuccess(true);
      setShowApplicationForm(false);
      setApplicationData({ coverLetter: '' });
      loadApplications();
    } catch (error) {
      alert(error.message || 'Failed to submit application');
    }
  };

  const postedDate = job.postedDate 
    ? new Date(job.postedDate).toLocaleDateString()
    : new Date().toLocaleDateString();

  return (
    <div className="job-details-container">
      <div className="container">
        <Link to="/jobs" className="back-link">← Back to Jobs</Link>

        <div className="job-details">
          <div className="job-details-header">
            <div>
              <h1>{job.title}</h1>
              <p className="job-company">{job.company}</p>
              <div className="job-meta">
                <span>📍 {job.location}</span>
                <span>💼 {job.type}</span>
                <span>💰 {job.salary}</span>
                <span>📅 Posted: {postedDate}</span>
              </div>
            </div>
            {user && user.userType === 'jobSeeker' && (
              <div className="apply-section">
                {hasApplied ? (
                  <div className="applied-badge">
                    ✓ You have already applied for this job
                  </div>
                ) : (
                  <button
                    onClick={() => setShowApplicationForm(!showApplicationForm)}
                    className="btn btn-primary btn-large"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            )}
          </div>

          {applicationSuccess && (
            <div className="success-message">
              Application submitted successfully!
            </div>
          )}

          {showApplicationForm && !hasApplied && (
            <div className="application-form-card">
              <h3>Apply for this Position</h3>
              <form onSubmit={handleApplicationSubmit}>
                <div className="form-group">
                  <label htmlFor="coverLetter">Cover Letter</label>
                  <textarea
                    id="coverLetter"
                    name="coverLetter"
                    value={applicationData.coverLetter}
                    onChange={(e) => setApplicationData({ coverLetter: e.target.value })}
                    placeholder="Tell us why you're a great fit for this position..."
                    rows="6"
                    required
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    Submit Application
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowApplicationForm(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="job-details-content">
            <div className="job-section">
              <h2>Job Description</h2>
              <p>{job.description}</p>
            </div>

            <div className="job-section">
              <h2>Requirements</h2>
              <p>{job.requirements}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
