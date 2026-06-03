const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all applications (for job seekers - their own, for employers - for their jobs)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};

    if (req.user.userType === 'jobSeeker') {
      query.jobSeekerId = req.user._id;
    } else if (req.user.userType === 'employer') {
      const employerJobs = await Job.find({ employerId: req.user._id });
      const jobIds = employerJobs.map(job => job._id);
      query.jobId = { $in: jobIds };
    }

    const applications = await Application.find(query)
      .populate('jobId')
      .populate('jobSeekerId', 'fullName email phone address skills experience education resume')
      .sort({ createdAt: -1 });
    
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single application
router.get('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('jobId')
      .populate('jobSeekerId', 'fullName email phone address skills experience education resume');
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check authorization
    if (req.user.userType === 'jobSeeker' && application.jobSeekerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (req.user.userType === 'employer') {
      const job = await Job.findById(application.jobId._id);
      if (job.employerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create application (Job Seeker only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'jobSeeker') {
      return res.status(403).json({ message: 'Only job seekers can apply for jobs' });
    }

    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: 'Job ID is required' });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      jobId,
      jobSeekerId: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = new Application({
      jobId,
      jobSeekerId: req.user._id,
      coverLetter: coverLetter || ''
    });

    await application.save();
    await application.populate('jobId');
    await application.populate('jobSeekerId', 'fullName email');

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update application status (Employer only)
router.put('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({ message: 'Only employers can update application status' });
    }

    const { status } = req.body;
    if (!['Pending', 'Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if employer owns the job
    if (application.jobId.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    application.status = status;
    await application.save();
    await application.populate('jobSeekerId', 'fullName email');

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Schedule interview for accepted application (Employer only)
router.put('/:id/interview', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({ message: 'Only employers can schedule interviews' });
    }

    const { interviewDate, interviewTime, interviewLocation, interviewLink, interviewAddress, interviewNotes } = req.body;

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if employer owns the job
    if (application.jobId.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to schedule interview for this application' });
    }

    // Check if application is accepted
    if (application.status !== 'Accepted') {
      return res.status(400).json({ message: 'Can only schedule interviews for accepted applications' });
    }

    // Validate required fields
    if (!interviewDate || !interviewTime || !interviewLocation) {
      return res.status(400).json({ message: 'Interview date, time, and location are required' });
    }

    // Validate location-specific fields
    if (interviewLocation === 'Online' && !interviewLink) {
      return res.status(400).json({ message: 'Interview link is required for online interviews' });
    }

    if (interviewLocation === 'In-Person' && !interviewAddress) {
      return res.status(400).json({ message: 'Interview address is required for in-person interviews' });
    }

    application.interviewScheduled = true;
    application.interviewDate = new Date(interviewDate);
    application.interviewTime = interviewTime;
    application.interviewLocation = interviewLocation;
    application.interviewLink = interviewLink || '';
    application.interviewAddress = interviewAddress || '';
    application.interviewNotes = interviewNotes || '';

    await application.save();
    await application.populate('jobSeekerId', 'fullName email');
    await application.populate('jobId', 'title company');

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
