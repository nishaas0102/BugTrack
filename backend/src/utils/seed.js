/**
 * Seed script - creates sample data for development/testing only.
 * DEVELOPMENT CREDENTIALS - do not use in production.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Project = require('../models/Project');
const Bug = require('../models/Bug');
const Comment = require('../models/Comment');
const connectDB = require('../config/db');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Comment.deleteMany({});
    await Bug.deleteMany({});
    await Project.deleteMany({});
    await User.deleteMany({});

    console.log('Creating users...');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@bugtrack.com',
      password: 'password123',
      role: 'admin',
    });

    const developer = await User.create({
      name: 'Nisha Developer',
      email: 'developer@bugtrack.com',
      password: 'password123',
      role: 'developer',
    });

    const developer2 = await User.create({
      name: 'Arun Kumar',
      email: 'arun@bugtrack.com',
      password: 'password123',
      role: 'developer',
    });

    const tester = await User.create({
      name: 'Priya Tester',
      email: 'tester@bugtrack.com',
      password: 'password123',
      role: 'tester',
    });

    console.log('Creating projects...');

    const project1 = await Project.create({
      name: 'E-Commerce Website',
      description: 'Online shopping platform with cart, payments and user management.',
      githubUrl: 'https://github.com/example/ecommerce',
      createdBy: admin._id,
      members: [admin._id, developer._id, developer2._id, tester._id],
    });

    const project2 = await Project.create({
      name: 'Mobile Banking App',
      description: 'Secure mobile banking application with transaction history and transfers.',
      githubUrl: 'https://github.com/example/banking',
      createdBy: admin._id,
      members: [admin._id, developer._id, tester._id],
    });

    console.log('Creating bugs...');

    const bugs = await Bug.insertMany([
      {
        title: 'Login button not working',
        description: 'Clicking the login button does nothing. No network request is sent.',
        priority: 'Critical',
        status: 'Open',
        project: project1._id,
        createdBy: tester._id,
        assignedTo: developer._id,
      },
      {
        title: 'Cart quantity not updating',
        description: 'When user changes quantity in cart, total price does not recalculate.',
        priority: 'High',
        status: 'In Progress',
        project: project1._id,
        createdBy: tester._id,
        assignedTo: developer2._id,
      },
      {
        title: 'Payment failure on checkout',
        description: 'Payment gateway returns 500 error during checkout process.',
        priority: 'Critical',
        status: 'Open',
        project: project1._id,
        createdBy: tester._id,
        assignedTo: null,
      },
      {
        title: 'Product image not loading',
        description: 'Product images show broken image icon on listing page.',
        priority: 'Medium',
        status: 'Resolved',
        project: project1._id,
        createdBy: tester._id,
        assignedTo: developer._id,
      },
      {
        title: 'Search filter returns wrong results',
        description: 'Searching for "shoes" also returns accessories.',
        priority: 'Low',
        status: 'Closed',
        project: project1._id,
        createdBy: tester._id,
        assignedTo: developer2._id,
      },
      {
        title: 'Session timeout too short',
        description: 'Users are logged out after 5 minutes of inactivity.',
        priority: 'Medium',
        status: 'Reopened',
        project: project2._id,
        createdBy: tester._id,
        assignedTo: developer._id,
      },
      {
        title: 'Transfer amount validation missing',
        description: 'User can enter negative amounts in transfer form.',
        priority: 'High',
        status: 'In Progress',
        project: project2._id,
        createdBy: tester._id,
        assignedTo: developer2._id,
      },
      {
        title: 'Transaction history pagination broken',
        description: 'Page 2 of transaction history shows same records as page 1.',
        priority: 'Medium',
        status: 'Open',
        project: project2._id,
        createdBy: tester._id,
        assignedTo: null,
      },
    ]);

    console.log('Creating comments...');

    await Comment.insertMany([
      { bug: bugs[0]._id, user: tester._id, message: 'I reproduced this issue on Chrome and Firefox.' },
      { bug: bugs[0]._id, user: developer._id, message: 'Found the issue - event listener was not attached. Fixing now.' },
      { bug: bugs[1]._id, user: developer2._id, message: 'This is a state management issue. Working on a fix.' },
      { bug: bugs[3]._id, user: developer._id, message: 'Fixed the image URL construction. Please verify.' },
      { bug: bugs[3]._id, user: tester._id, message: 'Tested again. It works now. Marking as resolved.' },
      { bug: bugs[5]._id, user: tester._id, message: 'Still timing out after the fix. Reopening this bug.' },
    ]);

    console.log('
✅ Seed data created successfully!
');
    console.log('Development Credentials (DEVELOPMENT ONLY):');
    console.log('------------------------------------------');
    console.log('Admin:     admin@bugtrack.com / password123');
    console.log('Developer: developer@bugtrack.com / password123');
    console.log('Tester:    tester@bugtrack.com / password123');
    console.log('------------------------------------------
');

    process.exit(0);
  } catch (error) {
    console.error(`Seed error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
