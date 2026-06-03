import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Profile.css';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    resume: null,
    skills: '',
    experience: '',
    education: '',
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    contactPersonName: '',
    companyDescription: ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.userType === 'jobSeeker') {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        resume: user.resume || null,
        skills: user.skills || '',
        experience: user.experience || '',
        education: user.education || ''
      });
    } else {
      setFormData({
        companyName: user.companyName || '',
        companyEmail: user.email || '',
        companyPhone: user.companyPhone || '',
        companyAddress: user.companyAddress || '',
        contactPersonName: user.contactPersonName || '',
        companyDescription: user.companyDescription || ''
      });
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    setSuccessMessage('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setFormData(prev => ({
          ...prev,
          resume: file // Store the actual file object
        }));
      } else {
        alert('Please upload a PDF or DOC file only');
      }
    }
  };

  const validate = () => {
    const newErrors = {};

    if (user.userType === 'jobSeeker') {
      if (!formData.fullName.trim()) {
        newErrors.fullName = 'Full name is required';
      }
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    } else {
      if (!formData.companyName.trim()) {
        newErrors.companyName = 'Company name is required';
      }
      if (!formData.companyEmail.trim()) {
        newErrors.companyEmail = 'Company email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.companyEmail)) {
        newErrors.companyEmail = 'Please enter a valid email address';
      }
      if (!formData.contactPersonName.trim()) {
        newErrors.contactPersonName = 'Contact person name is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    try {
      const profileData = user.userType === 'jobSeeker' 
        ? {
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            skills: formData.skills,
            experience: formData.experience,
            education: formData.education
          }
        : {
            companyName: formData.companyName,
            email: formData.companyEmail,
            companyPhone: formData.companyPhone,
            companyAddress: formData.companyAddress,
            contactPersonName: formData.contactPersonName,
            companyDescription: formData.companyDescription
          };

      // First update profile
      const result = await updateProfile(profileData);
      
      // Then upload resume if it's a file
      if (user.userType === 'jobSeeker' && formData.resume instanceof File) {
        const resumeFormData = new FormData();
        resumeFormData.append('resume', formData.resume);
        
        try {
          const api = require('../utils/api').default;
          await api.post('/users/upload-resume', resumeFormData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
        } catch (uploadError) {
          console.error('Resume upload failed:', uploadError);
        }
      }

      if (result.success) {
        setSuccessMessage('Profile updated successfully!');
      } else {
        setSuccessMessage(result.error || 'Failed to update profile');
      }
    } catch (error) {
      setSuccessMessage(error.message || 'An error occurred');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="profile-container">
      {/* Profile Overview Section */}
      <div className="profile-overview">
        <div className="profile-avatar">
          <div className="avatar-circle">
            {user.userType === 'jobSeeker' 
              ? (user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U')
              : (user.companyName ? user.companyName.charAt(0).toUpperCase() : 'C')
            }
          </div>
        </div>
        <div className="profile-info">
          <h1>
            {user.userType === 'jobSeeker' 
              ? user.fullName || 'Job Seeker'
              : user.companyName || 'Company'
            }
          </h1>
          <p className="profile-email">{user.email}</p>
          <div className="profile-badges">
            <span className="user-type-badge">
              {user.userType === 'jobSeeker' ? '👤 Job Seeker' : '🏢 Employer'}
            </span>
            {user.userType === 'jobSeeker' && user.phone && (
              <span className="profile-badge">📞 {user.phone}</span>
            )}
            {user.userType === 'employer' && user.companyPhone && (
              <span className="profile-badge">📞 {user.companyPhone}</span>
            )}
          </div>
          {user.userType === 'jobSeeker' && user.address && (
            <p className="profile-location">📍 {user.address}</p>
          )}
          {user.userType === 'employer' && user.companyAddress && (
            <p className="profile-location">📍 {user.companyAddress}</p>
          )}
        </div>
      </div>

      <div className="profile-card">
        <h2>{user.userType === 'jobSeeker' ? 'Edit Profile' : 'Edit Company Profile'}</h2>

        {successMessage && (
          <div className={successMessage.includes('successfully') ? 'success-message' : 'error-message'}>
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {user.userType === 'jobSeeker' ? (
            <>
              <div className="form-section">
                <h3>Personal Information</h3>
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={errors.fullName ? 'error' : ''}
                  />
                  {errors.fullName && <span className="error-text">{errors.fullName}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? 'error' : ''}
                  />
                  {errors.email && <span className="error-text">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your address"
                    rows="3"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Professional Details</h3>
                <div className="form-group">
                  <label htmlFor="skills">Skills (comma separated)</label>
                  <input
                    type="text"
                    id="skills"
                    name="skills"
                    value={formData.skills || ''}
                    onChange={handleChange}
                    placeholder="e.g., React, JavaScript, Node.js"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="experience">Years of Experience</label>
                  <input
                    type="number"
                    id="experience"
                    name="experience"
                    value={formData.experience || ''}
                    onChange={handleChange}
                    placeholder="e.g., 3"
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="education">Education</label>
                  <input
                    type="text"
                    id="education"
                    name="education"
                    value={formData.education || ''}
                    onChange={handleChange}
                    placeholder="e.g., Bachelor's in Computer Science"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Resume Upload</h3>
                <div className="form-group">
                  <label htmlFor="resume">Upload Resume (PDF/DOC only)</label>
                  <input
                    type="file"
                    id="resume"
                    name="resume"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                  />
                  {formData.resume && (
                    <p className="file-info">Selected: {formData.resume.name || formData.resume}</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="form-section">
              <h3>Company Information</h3>
              <div className="form-group">
                <label htmlFor="companyName">Company Name</label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  className={errors.companyName ? 'error' : ''}
                />
                {errors.companyName && <span className="error-text">{errors.companyName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="companyEmail">Company Email</label>
                <input
                  type="email"
                  id="companyEmail"
                  name="companyEmail"
                  value={formData.companyEmail}
                  onChange={handleChange}
                  className={errors.companyEmail ? 'error' : ''}
                />
                {errors.companyEmail && <span className="error-text">{errors.companyEmail}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="companyPhone">Company Phone</label>
                <input
                  type="tel"
                  id="companyPhone"
                  name="companyPhone"
                  value={formData.companyPhone}
                  onChange={handleChange}
                  placeholder="Enter company phone number"
                />
              </div>

              <div className="form-group">
                <label htmlFor="companyAddress">Company Address</label>
                <textarea
                  id="companyAddress"
                  name="companyAddress"
                  value={formData.companyAddress}
                  onChange={handleChange}
                  placeholder="Enter company address"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contactPersonName">Contact Person Name</label>
                <input
                  type="text"
                  id="contactPersonName"
                  name="contactPersonName"
                  value={formData.contactPersonName}
                  onChange={handleChange}
                  className={errors.contactPersonName ? 'error' : ''}
                />
                {errors.contactPersonName && <span className="error-text">{errors.contactPersonName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="companyDescription">Company Description</label>
                <textarea
                  id="companyDescription"
                  name="companyDescription"
                  value={formData.companyDescription}
                  onChange={handleChange}
                  placeholder="Tell us about your company..."
                  rows="4"
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full">
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
