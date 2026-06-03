const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply auth and isAdmin middleware to all admin routes
router.use(auth, isAdmin);

// Get Dashboard Analytics
router.get('/analytics', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ userType: { $ne: 'admin' } });
    const totalJobSeekers = await User.countDocuments({ userType: 'jobSeeker' });
    const totalEmployers = await User.countDocuments({ userType: 'employer' });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    res.json({
      totalUsers,
      totalJobSeekers,
      totalEmployers,
      totalJobs,
      totalApplications
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ userType: { $ne: 'admin' } }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

// Delete a user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Also remove their jobs and applications if needed, for now just delete the user
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

// Get all jobs
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.find().populate('employerId', 'companyName');
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
});

// Delete a job
router.delete('/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    await Job.findByIdAndDelete(req.params.id);
    // Optionally delete applications associated with this job
    await Application.deleteMany({ jobId: req.params.id });
    
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting job' });
  }
});

module.exports = router;
