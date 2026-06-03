import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Logo from './Logo';
import '../styles/Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== 'undefined') {
        if (window.scrollY > lastScrollY && window.scrollY > 80) {
          // scrolling down
          setIsVisible(false);
          setIsMobileMenuOpen(false); // Close mobile menu when scrolling
        } else {
          // scrolling up
          setIsVisible(true);
        }
        setLastScrollY(window.scrollY);
      }
    };

    window.addEventListener('scroll', controlNavbar);
    return () => {
      window.removeEventListener('scroll', controlNavbar);
    };
  }, [lastScrollY]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };
  
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  
  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className={`navbar ${isVisible ? '' : 'navbar-hidden'}`}>
      <div className="navbar-container">
        <div className="navbar-brand-container">
          <Link to="/" onClick={closeMenu} style={{textDecoration: 'none'}}>
            <Logo />
          </Link>
          <button className="mobile-menu-btn" onClick={toggleMobileMenu} aria-label="Toggle navigation">
            <div className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>
        </div>
        
        <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="navbar-link" onClick={closeMenu}>Home</Link>
          <Link to="/jobs" className="navbar-link" onClick={closeMenu}>Search Jobs</Link>
          {user ? (
            <>
              {user.userType === 'admin' ? (
                <Link to="/admin-dashboard" className="navbar-link" onClick={closeMenu}>Admin Dashboard</Link>
              ) : (
                <Link to="/dashboard" className="navbar-link" onClick={closeMenu}>Dashboard</Link>
              )}
              <Link to="/profile" className="navbar-link" onClick={closeMenu}>Profile</Link>
              <button onClick={() => { toggleTheme(); closeMenu(); }} className="theme-toggle" aria-label="Toggle theme">
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <button onClick={handleLogout} className="navbar-button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link" onClick={closeMenu}>Login</Link>
              <Link to="/register" className="navbar-button" onClick={closeMenu}>Register</Link>
              <button onClick={() => { toggleTheme(); closeMenu(); }} className="theme-toggle" aria-label="Toggle theme">
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
