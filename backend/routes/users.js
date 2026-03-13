const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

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

module.exports = router;
