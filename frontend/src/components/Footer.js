import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import '../styles/Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" style={{textDecoration: 'none'}}>
            <Logo />
          </Link>
          <p className="footer-description">
            Connecting talented professionals with top companies. Your next career move starts here with our premium job portal.
          </p>
        </div>
        
        <div className="footer-links">
          <div className="footer-column">
            <h3>For Job Seekers</h3>
            <ul>
              <li><Link to="/jobs">Browse Jobs</Link></li>
              <li><Link to="/register">Create Profile</Link></li>
              <li><Link to="/login">Job Alerts</Link></li>
              <li><Link to="/login">Saved Jobs</Link></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h3>For Employers</h3>
            <ul>
              <li><Link to="/register">Post a Job</Link></li>
              <li><Link to="/login">Browse Resumes</Link></li>
              <li><Link to="/login">Employer Dashboard</Link></li>
              <li><Link to="/">Pricing Plans</Link></li>
            </ul>
          </div>
          
          <div className="footer-column">
            <h3>Company</h3>
            <ul>
              <li><Link to="/">About Us</Link></li>
              <li><Link to="/">Contact</Link></li>
              <li><Link to="/">Privacy Policy</Link></li>
              <li><Link to="/">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {currentYear} JobPortal. All rights reserved.</p>
        <div className="social-links">
          <a href="#" aria-label="Facebook">📱</a>
          <a href="#" aria-label="Twitter">🐦</a>
          <a href="#" aria-label="LinkedIn">💼</a>
          <a href="#" aria-label="Instagram">📸</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
