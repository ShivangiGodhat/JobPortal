import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Home.css';

const Home = () => {
  const { user, jobs, loadJobs } = useAuth();

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const featuredJobs = jobs.slice(0, 6);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Opportunities Made For You</h1>
          <p>Connect with top employers and discover opportunities that match your skills</p>
          {!user && (
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary">Get Started</Link>
              <Link to="/jobs" className="btn btn-secondary">Search Jobs</Link>
            </div>
          )}
          {user && (
            <div className="hero-buttons">
              <Link to="/jobs" className="btn btn-primary">Search Jobs</Link>
              <Link to="/dashboard" className="btn btn-secondary">Go to Dashboard</Link>
            </div>
          )}
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Why Choose Us?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Easy Job Search</h3>
              <p>Find jobs by keyword, location, and type with our advanced search filters</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👤</div>
              <h3>Profile Management</h3>
              <p>Create and manage your professional profile to stand out to employers</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Track Applications</h3>
              <p>Monitor your job applications and stay updated on your progress</p>
            </div>
          </div>
        </div>
      </section>

      <section className="featured-jobs">
        <div className="container">
          <h2>Featured Jobs</h2>
          <div className="jobs-grid">
            {featuredJobs.map(job => (
              <div key={job._id || job.id} className="job-card">
                <h3>{job.title}</h3>
                <p className="job-company">{job.company}</p>
                <p className="job-location">{job.location}</p>
                <p className="job-type">{job.type}</p>
                <Link to={`/jobs/${job._id || job.id}`} className="btn btn-small">View Details</Link>
              </div>
            ))}
          </div>
          <div className="view-all">
            <Link to="/jobs" className="btn btn-primary">View All Jobs</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
