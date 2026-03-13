import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/JobSearch.css';

const JobSearch = () => {
  const { jobs, loadJobs } = useAuth();
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    type: ''
  });
  const [filteredJobs, setFilteredJobs] = useState([]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    const fetchFilteredJobs = async () => {
      try {
        const params = new URLSearchParams();
        if (filters.keyword) params.append('keyword', filters.keyword);
        if (filters.location) params.append('location', filters.location);
        if (filters.type) params.append('type', filters.type);
        
        const response = await api.get(`/jobs?${params.toString()}`);
        setFilteredJobs(response.data);
      } catch (error) {
        // Fallback to client-side filtering
        const filtered = jobs.filter(job => {
          const matchesKeyword = !filters.keyword || 
            job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
            job.company.toLowerCase().includes(filters.keyword.toLowerCase()) ||
            job.description.toLowerCase().includes(filters.keyword.toLowerCase());
          
          const matchesLocation = !filters.location || 
            job.location.toLowerCase().includes(filters.location.toLowerCase());
          
          const matchesType = !filters.type || job.type === filters.type;

          return matchesKeyword && matchesLocation && matchesType;
        });
        setFilteredJobs(filtered);
      }
    };

    fetchFilteredJobs();
  }, [filters, jobs]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const jobTypes = [...new Set(jobs.map(job => job.type))];
  const locations = [...new Set(jobs.map(job => job.location))];

  return (
    <div className="job-search-container">
      <div className="container">
        <h1>Search Jobs</h1>
        
        <div className="search-filters">
          <div className="filter-group">
            <label>Keyword</label>
            <input
              type="text"
              name="keyword"
              value={filters.keyword}
              onChange={handleFilterChange}
              placeholder="Search by job title, company..."
            />
          </div>

          <div className="filter-group">
            <label>Location</label>
            <select
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
            >
              <option value="">All Locations</option>
              {locations.map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Job Type</label>
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
            >
              <option value="">All Types</option>
              {jobTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="results-info">
          <p>Found {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="jobs-list">
          {filteredJobs.length > 0 ? (
            filteredJobs.map(job => (
              <div key={job._id || job.id} className="job-card">
                <div className="job-card-header">
                  <h3>{job.title}</h3>
                  <span className="job-type-badge">{job.type}</span>
                </div>
                <p className="job-company">{job.company}</p>
                <p className="job-location">📍 {job.location}</p>
                <p className="job-salary">💰 {job.salary}</p>
                <p className="job-description">{job.description.substring(0, 150)}...</p>
                <div className="job-card-footer">
                  <Link to={`/jobs/${job._id || job.id}`} className="btn btn-primary">
                    View Details
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="no-jobs">
              <p>No jobs found matching your criteria. Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSearch;
