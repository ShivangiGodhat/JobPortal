const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: function() {
      return this.userType === 'jobSeeker';
    }
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  userType: {
    type: String,
    enum: ['jobSeeker', 'employer', 'admin'],
    required: true
  },
  // Job Seeker fields
  phone: String,
  address: String,
  resume: String,
  skills: String,
  experience: String,
  education: String,
  // Employer fields
  companyName: {
    type: String,
    required: function() {
      return this.userType === 'employer';
    }
  },
  companyPhone: String,
  companyAddress: String,
  contactPersonName: String,
  companyDescription: String
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);
