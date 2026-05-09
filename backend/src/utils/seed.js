const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Group = require('../models/Group');
const Quiz = require('../models/Quiz');
const connectDB = require('../config/db');
require('dotenv').config();

const seedData = async () => {
  await connectDB();
  
  // Clear existing data
  await User.deleteMany();
  await Group.deleteMany();
  await Quiz.deleteMany();
  
  // Create demo users
  const user1 = await User.create({
    name: 'Alex Kumar',
    email: 'alex@example.com',
    password: 'password123'
  });
  
  const user2 = await User.create({
    name: 'Priya Sharma',
    email: 'priya@example.com',
    password: 'password123'
  });
  
  const user3 = await User.create({
    name: 'Rahul Patel',
    email: 'rahul@example.com',
    password: 'password123'
  });
  
  // Create demo groups
  const group1 = await Group.create({
    name: 'Circuit Theory',
    subject: 'Electronics',
    description: 'Discuss KVL, KCL, Thevenin, Norton, and all circuit analysis topics.',
    icon: '⚡',
    color: '#e3f2fd',
    creator: user1._id,
    members: [user1._id, user2._id, user3._id]
  });
  
  const group2 = await Group.create({
    name: 'Engineering Maths',
    subject: 'Mathematics',
    description: 'Calculus, Linear Algebra, Differential Equations, and more.',
    icon: '📐',
    color: '#fff3e0',
    creator: user2._id,
    members: [user1._id, user2._id]
  });
  
  const group3 = await Group.create({
    name: 'Data Structures',
    subject: 'Computer Science',
    description: 'Arrays, Linked Lists, Trees, Graphs, and algorithms.',
    icon: '🌲',
    color: '#e8f8f5',
    creator: user3._id,
    members: [user1._id, user3._id]
  });
  
  // Create demo quizzes
  await Quiz.create({
    title: 'Basic Calculus',
    subject: 'Engineering Maths',
    difficulty: 'easy',
    creator: user2._id,
    group: group2._id,
    questions: [
      {
        question: 'What is the derivative of sin(x)?',
        options: ['cos(x)', '-cos(x)', '-sin(x)', 'tan(x)'],
        correctAnswer: 0,
        explanation: 'The derivative of sin(x) is cos(x). Remember: d/dx[sin(x)] = cos(x).'
      },
      {
        question: 'What is the integral of 2x?',
        options: ['x²', 'x² + C', '2x²', 'x'],
        correctAnswer: 1,
        explanation: '∫2x dx = x² + C. The power rule: ∫xⁿ dx = xⁿ⁺¹/(n+1) + C.'
      }
    ],
    attempts: 5
  });
  
  await Quiz.create({
    title: 'Circuit Analysis',
    subject: 'Circuit Theory',
    difficulty: 'medium',
    creator: user1._id,
    group: group1._id,
    questions: [
      {
        question: 'In a series RLC circuit at resonance, what is the phase angle?',
        options: ['90° (current leads)', '0° (in phase)', '90° (current lags)', '45°'],
        correctAnswer: 1,
        explanation: 'At resonance, XL = XC, so they cancel out. The circuit behaves purely resistively (0° phase angle).'
      }
    ],
    attempts: 3
  });
  
  console.log('✅ Demo data seeded successfully!');
  console.log('\nDemo Accounts:');
  console.log('  alex@example.com / password123');
  console.log('  priya@example.com / password123');
  console.log('  rahul@example.com / password123');
  process.exit(0);
};

seedData().catch(err => {
  console.error(err);
  process.exit(1);
});
