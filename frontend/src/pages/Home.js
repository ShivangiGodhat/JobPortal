import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import '../styles/Home.css';

const Home = () => {
  const { user, jobs, loadJobs } = useAuth();
  
  // Refs for scroll reveal
  const revealRefs = useRef([]);
  revealRefs.current = [];

  const addToRefs = (el) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active-reveal');
          }
        });
      },
      { threshold: 0.1 }
    );

    revealRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      revealRefs.current.forEach((ref) => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, []);

  const featuredJobs = jobs.slice(0, 6);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="typing-effect">Opportunities Made For You</h1>
          <p>Connect with top employers and discover opportunities that match your skills. Build your future today.</p>
          {!user && (
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary glass-btn">Get Started</Link>
              <Link to="/jobs" className="btn btn-secondary glass-btn">Search Jobs</Link>
            </div>
          )}
          {user && (
            <div className="hero-buttons">
              <Link to="/jobs" className="btn btn-primary glass-btn">Search Jobs</Link>
              <Link to="/dashboard" className="btn btn-secondary glass-btn">Go to Dashboard</Link>
            </div>
          )}
        </div>
        
        {/* Floating elements for dynamic design */}
        <div className="floating-elements">
          <div className="float-card card-1">🚀 500+ New Jobs</div>
          <div className="float-card card-2">💼 Top Companies</div>
          <div className="float-card card-3">✨ Easy Apply</div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="reveal" ref={addToRefs}>Why Choose Us?</h2>
          <div className="features-grid">
            <div className="feature-card reveal" ref={addToRefs}>
              <div className="feature-icon">🔍</div>
              <h3>Easy Job Search</h3>
              <p>Find jobs by keyword, location, and type with our advanced search filters</p>
            </div>
            <div className="feature-card reveal" ref={addToRefs}>
              <div className="feature-icon">👤</div>
              <h3>Profile Management</h3>
              <p>Create and manage your professional profile to stand out to employers</p>
            </div>
            <div className="feature-card reveal" ref={addToRefs}>
              <div className="feature-icon">📊</div>
              <h3>Track Applications</h3>
              <p>Monitor your job applications and stay updated on your progress</p>
            </div>
          </div>
        </div>
      </section>

      {/* { <section className="featured-jobs">
        <div className="container">
          <h2 className="reveal" ref={addToRefs}>Featured Jobs</h2>
          <div className="jobs-grid">
            {featuredJobs.map((job, index) => (
              <div key={job._id || job.id} className="job-card reveal" ref={addToRefs} style={{transitionDelay: `${index * 0.1}s`}}>
                <h3>{job.title}</h3>
                <p className="job-company">{job.company}</p>
                <p className="job-location">{job.location}</p>
                <p className="job-type">{job.type}</p>
                <Link to={`/jobs/${job._id || job.id}`} className="btn btn-small">View Details</Link>
              </div>
            ))}
          </div>
          <div className="view-all reveal" ref={addToRefs}>
            <Link to="/jobs" className="btn btn-primary">View All Jobs</Link>
          </div>
        </div>
      </section> } */}
      <Footer />
    </div>
  );
};

export default Home;
