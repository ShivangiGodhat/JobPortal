const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Setup multer for file uploads
const uploadDir = path.join(__dirname, '../uploads/resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${req.user._id}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'text/plain'
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and DOC files are allowed.'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const updates = req.body;
    
    // Don't allow changing email, password, or userType
    delete updates.email;
    delete updates.password;
    delete updates.userType;

    Object.assign(req.user, updates);
    await req.user.save();

    res.json({ user: req.user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload resume
router.post('/upload-resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Delete old resume if exists
    if (req.user.resume) {
      const oldResumePath = path.join(uploadDir, path.basename(req.user.resume));
      if (fs.existsSync(oldResumePath)) {
        fs.unlinkSync(oldResumePath);
      }
    }

    // Update user with new resume
    req.user.resume = `${req.file.filename}`;
    await req.user.save();

    res.json({
      message: 'Resume uploaded successfully',
      resumeName: req.file.originalname,
      resumeFile: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Download resume (with authentication)
router.get('/:userId/resume', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const resumePath = path.join(uploadDir, user.resume);
    
    // Check if file exists
    if (!fs.existsSync(resumePath)) {
      return res.status(404).json({ message: 'Resume file not found on server' });
    }

    // Send file as download
    res.download(resumePath, `${user.fullName}_resume${path.extname(user.resume)}`);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Public resume download endpoint (no auth required for viewing)
router.get('/resume/download/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const resumePath = path.join(uploadDir, user.resume);
    
    // Check if file exists
    if (!fs.existsSync(resumePath)) {
      return res.status(404).json({ message: 'Resume file not found on server' });
    }

    // Send file as download
    res.download(resumePath, `${user.fullName}_resume${path.extname(user.resume)}`);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
