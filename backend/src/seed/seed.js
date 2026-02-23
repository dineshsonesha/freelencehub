/**
 * Seed Script — FreelanceHub
 * Run: node src/seed/seed.js
 *
 * Creates sample users, tasks, proposals, projects, and wallets.
 * Wipes all existing data first.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const User             = require('../models/User');
const DeveloperProfile = require('../models/DeveloperProfile');
const ClientProfile    = require('../models/ClientProfile');
const Task             = require('../models/Task');
const Proposal         = require('../models/Proposal');
const Project          = require('../models/Project');
const Wallet           = require('../models/Wallet');
const Transaction      = require('../models/Transaction');
const Review           = require('../models/Review');

const HASH_ROUNDS = 10;

async function seed() {
  console.log('[Seed] Connecting to MongoDB…');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('[Seed] Connected. Clearing old data…');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}), DeveloperProfile.deleteMany({}), ClientProfile.deleteMany({}),
    Task.deleteMany({}), Proposal.deleteMany({}), Project.deleteMany({}),
    Wallet.deleteMany({}), Transaction.deleteMany({}), Review.deleteMany({}),
  ]);

  // ── Users ────────────────────────────────────────────────────────────────
  const password = await bcrypt.hash('Password@123', HASH_ROUNDS);

  const [admin, client1, client2, dev1, dev2, dev3] = await User.insertMany([
    { name: 'Admin User',     email: 'admin@freelancehub.com',  phone:'9999000001', password, role:'ADMIN'     },
    { name: 'Priya Sharma',   email: 'priya@example.com',       phone:'9999000002', password, role:'CLIENT'    },
    { name: 'Rahul Mehta',    email: 'rahul@example.com',       phone:'9999000003', password, role:'CLIENT'    },
    { name: 'Arjun Singh',    email: 'arjun@example.com',       phone:'9999000004', password, role:'DEVELOPER' },
    { name: 'Sneha Patel',    email: 'sneha@example.com',       phone:'9999000005', password, role:'DEVELOPER' },
    { name: 'Vikram Kumar',   email: 'vikram@example.com',      phone:'9999000006', password, role:'DEVELOPER' },
  ]);

  console.log('[Seed] Users created');

  // ── Wallets ───────────────────────────────────────────────────────────────
  await Wallet.insertMany([
    { userId: admin._id,   balance: 0       },
    { userId: client1._id, balance: 250000  },
    { userId: client2._id, balance: 180000  },
    { userId: dev1._id,    balance: 45000   },
    { userId: dev2._id,    balance: 32000   },
    { userId: dev3._id,    balance: 18000   },
  ]);

  console.log('[Seed] Wallets created');

  // ── Developer Profiles ────────────────────────────────────────────────────
  await DeveloperProfile.insertMany([
    {
      userId:       dev1._id,
      bio:          'Full-stack developer with 5+ years of experience in React and Node.js. Passionate about building scalable web applications.',
      skills:       ['React', 'Node.js', 'MongoDB', 'Express', 'TypeScript', 'AWS'],
      experience:   '5 years',
      portfolioLink:'https://arjunsingh.dev',
      githubId:     'arjunsingh',
    },
    {
      userId:       dev2._id,
      bio:          'Mobile & web developer specializing in React Native and Flutter. Delivered 30+ apps on the App Store and Play Store.',
      skills:       ['React Native', 'Flutter', 'Firebase', 'REST APIs', 'Swift'],
      experience:   '4 years',
      portfolioLink:'https://snehapatel.dev',
      githubId:     'snehapatel',
    },
    {
      userId:       dev3._id,
      bio:          'Backend-focused engineer with expertise in Python, Django, and microservices architecture.',
      skills:       ['Python', 'Django', 'PostgreSQL', 'Docker', 'Redis', 'FastAPI'],
      experience:   '3 years',
      portfolioLink:'https://vikramkumar.dev',
      githubId:     'vikramkumar',
    },
  ]);

  // ── Client Profiles ───────────────────────────────────────────────────────
  await ClientProfile.insertMany([
    {
      userId:      client1._id,
      companyName: 'TechNova Solutions',
      location:    'Bangalore, India',
      website:     'https://technova.in',
    },
    {
      userId:      client2._id,
      companyName: 'FinServe India',
      location:    'Mumbai, India',
      website:     'https://finserve.in',
    },
  ]);

  console.log('[Seed] Profiles created');

  // ── Tasks ─────────────────────────────────────────────────────────────────
  const [task1, task2, task3, task4, task5] = await Task.insertMany([
    {
      clientId:    client1._id,
      title:       'Build a React E-commerce Dashboard',
      description: 'Need a fully responsive admin dashboard for our e-commerce platform. Should include order management, product listings, analytics charts, and user management sections.',
      budget:      75000,
      duration:    '3 weeks',
      techSkills:  ['React', 'TypeScript', 'Tailwind CSS', 'REST API'],
      status:      'OPEN',
    },
    {
      clientId:    client1._id,
      developerId: dev1._id,
      title:       'Node.js REST API for Mobile App',
      description: 'Develop a scalable REST API for our mobile application. Needs user auth, product management, and payment integration.',
      budget:      55000,
      duration:    '2 weeks',
      techSkills:  ['Node.js', 'Express', 'MongoDB', 'JWT'],
      status:      'IN_PROGRESS',
    },
    {
      clientId:    client2._id,
      title:       'Python Data Analytics Pipeline',
      description: 'Build an automated data pipeline that ingests CSVs from S3, processes them with Pandas, and stores insights in PostgreSQL.',
      budget:      90000,
      duration:    '4 weeks',
      techSkills:  ['Python', 'Pandas', 'PostgreSQL', 'AWS S3'],
      status:      'OPEN',
    },
    {
      clientId:    client2._id,
      developerId: dev2._id,
      title:       'React Native Banking App UI',
      description: 'Redesign and develop a new UI for our digital banking app. Should support iOS and Android with biometric login.',
      budget:      120000,
      duration:    '5 weeks',
      techSkills:  ['React Native', 'TypeScript', 'Firebase', 'Biometrics'],
      status:      'SUBMITTED',
    },
    {
      clientId:    client1._id,
      title:       'Flutter Delivery Tracking App',
      description: 'Create a real-time delivery tracking app with Google Maps integration, push notifications, and order status updates.',
      budget:      85000,
      duration:    '4 weeks',
      techSkills:  ['Flutter', 'Dart', 'Google Maps API', 'Firebase'],
      status:      'OPEN',
    },
  ]);

  console.log('[Seed] Tasks created');

  // ── Proposals ─────────────────────────────────────────────────────────────
  await Proposal.insertMany([
    {
      taskId:       task1._id,
      developerId:  dev1._id,
      bidAmount:    70000,
      message:      'I have built 10+ React dashboards and can deliver this with clean TypeScript code, responsive design, and full documentation.',
      deliveryTime: '2.5 weeks',
      status:       'PENDING',
    },
    {
      taskId:       task1._id,
      developerId:  dev2._id,
      bidAmount:    72000,
      message:      'Experienced in React + Tailwind dashboards. Can include dark mode and export features as bonuses.',
      deliveryTime: '3 weeks',
      status:       'PENDING',
    },
    {
      taskId:       task2._id,
      developerId:  dev1._id,
      bidAmount:    52000,
      message:      'I specialize in Node.js REST APIs. I will set up auth, CRUD, and payment webhooks within the deadline.',
      deliveryTime: '2 weeks',
      status:       'ACCEPTED',
    },
    {
      taskId:       task3._id,
      developerId:  dev3._id,
      bidAmount:    88000,
      message:      'Python/Pandas expert. I have built 5+ ETL pipelines. Will use async workers for performance.',
      deliveryTime: '3.5 weeks',
      status:       'PENDING',
    },
  ]);

  console.log('[Seed] Proposals created');

  // ── Marketplace Projects ──────────────────────────────────────────────────
  await Project.insertMany([
    {
      ownerId:     dev1._id,
      title:       'Full-Stack E-Commerce Starter',
      description: 'Production-ready e-commerce starter with React frontend, Node.js backend, Stripe payments, admin panel, and product management. Includes full source code and deployment guide.',
      techStack:   ['React', 'Node.js', 'MongoDB', 'Stripe', 'Tailwind CSS'],
      githubLink:  'https://github.com/example/ecommerce-starter',
      demoLink:    'https://ecommerce-demo.vercel.app',
      price:       4999,
      category:    'E-Commerce',
      status:      'ACTIVE',
    },
    {
      ownerId:     dev2._id,
      title:       'React Native Fitness Tracker App',
      description: 'Complete fitness tracking mobile app with workout logging, calorie counter, progress charts, and social sharing. Built with React Native and Firebase.',
      techStack:   ['React Native', 'Firebase', 'Redux', 'Expo'],
      githubLink:  'https://github.com/example/fitness-app',
      demoLink:    'https://fitness-demo.netlify.app',
      price:       6499,
      category:    'Mobile App',
      status:      'ACTIVE',
    },
    {
      ownerId:     dev3._id,
      title:       'Django REST API Boilerplate',
      description: 'Production-ready Django REST boilerplate with JWT auth, role-based permissions, Celery workers, Redis caching, Docker setup, and CI/CD pipeline.',
      techStack:   ['Python', 'Django', 'PostgreSQL', 'Redis', 'Docker'],
      githubLink:  'https://github.com/example/django-boilerplate',
      demoLink:    null,
      price:       2999,
      category:    'API / Backend',
      status:      'ACTIVE',
    },
    {
      ownerId:     dev1._id,
      title:       'Real-Time Chat Application',
      description: 'Feature-rich real-time chat app with Socket.io, private rooms, file sharing, emoji reactions, and message history. Supports 1000+ concurrent users.',
      techStack:   ['React', 'Socket.io', 'Node.js', 'MongoDB', 'AWS S3'],
      githubLink:  'https://github.com/example/chat-app',
      demoLink:    'https://chat-demo.vercel.app',
      price:       5499,
      category:    'Web Application',
      status:      'ACTIVE',
    },
    {
      ownerId:     dev2._id,
      title:       'Admin Dashboard UI Kit',
      description: 'Beautiful and fully responsive admin dashboard with 50+ components, dark/light mode, charts, data tables, and complete React + Tailwind source code.',
      techStack:   ['React', 'Tailwind CSS', 'Chart.js', 'TypeScript'],
      githubLink:  'https://github.com/example/admin-dashboard',
      demoLink:    'https://admin-demo.vercel.app',
      price:       3499,
      category:    'Dashboard',
      status:      'ACTIVE',
    },
  ]);

  console.log('[Seed] Marketplace projects created');

  // ── Review ────────────────────────────────────────────────────────────────
  await Review.insertMany([
    {
      taskId:      task2._id,
      clientId:    client1._id,
      developerId: dev1._id,
      rating:      5,
      comment:     'Arjun delivered exceptional work. Clean code, great communication, and delivered 2 days early. Highly recommend!',
    },
  ]);

  console.log('[Seed] Reviews created');
  console.log('\n[Seed] ✅ Database seeded successfully!');
  console.log('\n[Seed] 🔐 Test credentials (password for all: Password@123)');
  console.log('  Admin:     admin@freelancehub.com');
  console.log('  Client 1:  priya@example.com');
  console.log('  Client 2:  rahul@example.com');
  console.log('  Developer 1: arjun@example.com');
  console.log('  Developer 2: sneha@example.com');
  console.log('  Developer 3: vikram@example.com');

  await mongoose.disconnect();
}

seed().catch(e => { console.error('[Seed] Error:', e); process.exit(1); });
