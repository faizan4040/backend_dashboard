// Run: node seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB...');

  // Clear existing users
  await User.deleteMany({});

  const salt = await bcrypt.genSalt(10);

  const users = [
    {
      name: 'Admin User',
      email: 'admin@crm.com',
      password: await bcrypt.hash('admin123', salt),
      role: 'admin',
      employeeId: 'ADMIN001',
      phone: '9000000001',
      shiftStart: '09:00',
      shiftEnd: '18:00',
      graceTime: 15,
      department: 'Management',
    },
    {
      name: 'Ramesh Supervisor',
      email: 'supervisor@crm.com',
      password: await bcrypt.hash('sup123', salt),
      role: 'supervisor',
      employeeId: 'SUP001',
      phone: '9000000002',
      shiftStart: '09:00',
      shiftEnd: '18:00',
      graceTime: 15,
      department: 'Sales',
    },
    {
      name: 'Suresh Employee',
      email: 'emp@crm.com',
      password: await bcrypt.hash('emp123', salt),
      role: 'employee',
      employeeId: 'EMP001',
      phone: '9000000003',
      shiftStart: '09:30',
      shiftEnd: '18:30',
      graceTime: 10,
      department: 'Sales',
    },
    {
      name: 'Priya Employee',
      email: 'priya@crm.com',
      password: await bcrypt.hash('priya123', salt),
      role: 'employee',
      employeeId: 'EMP002',
      phone: '9000000004',
      shiftStart: '10:00',
      shiftEnd: '19:00',
      graceTime: 10,
      department: 'Sales',
    },
  ];

  await User.insertMany(users);
  console.log('✅ Users seeded successfully!');
  console.log('\n--- LOGIN CREDENTIALS ---');
  console.log('Admin:      admin@crm.com     / admin123');
  console.log('Supervisor: supervisor@crm.com / sup123');
  console.log('Employee:   emp@crm.com        / emp123');
  console.log('Employee:   priya@crm.com      / priya123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
