const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobportal', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    const adminExists = await User.findOne({ email: 'admin@jobportal.com' });
    if (adminExists) {
      console.log('Admin user already exists.');
      process.exit(0);
    }

    const adminUser = new User({
      email: 'admin@jobportal.com',
      password: 'adminpassword123',
      userType: 'admin',
    });

    await adminUser.save();
    console.log('Admin user seeded successfully!');
    console.log('Email: admin@jobportal.com');
    console.log('Password: adminpassword123');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
