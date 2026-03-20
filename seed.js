/**
 * seed.js — FreelanceHub database seeder
 * Run: node backend/seed.js
 *
 * Seeds:
 *  - Demo developer user (if not exist)
 *  - Demo client user (if not exist)
 *  - 3 marketplace projects (SaaS, Mobile App, Web App)
 *  - 3 open jobs for developers to apply to
 */

require('dotenv').config({ path: require('path').join(__dirname, 'backend', '.env') });
const mongoose = require('mongoose');
const path     = require('path');

// Load bcryptjs from backend/node_modules
let bcrypt;
try { bcrypt = require('bcryptjs'); }
catch { bcrypt = require(path.join(__dirname, 'backend', 'node_modules', 'bcryptjs')); }

const MONGO_URI = process.env.MONGODB_URI;
if (!MONGO_URI) { console.error('❌ MONGODB_URI not set in .env'); process.exit(1); }

// ── Models (loaded from backend) ───────────────────────────────────────────
// We need mongoose from the backend to share the same connection
const backendMongoose = mongoose;
const User    = require(path.join(__dirname, 'backend', 'src', 'models', 'User'));
const Project = require(path.join(__dirname, 'backend', 'src', 'models', 'Project'));
const Task    = require(path.join(__dirname, 'backend', 'src', 'models', 'Task'));
const Wallet  = require(path.join(__dirname, 'backend', 'src', 'models', 'Wallet'));

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // ── 1. Ensure demo users ─────────────────────────────────────────────────
  const hashedPw = await bcrypt.hash('Demo@12345', 10);

  let developer = await User.findOne({ email: 'demo.developer@freelancehub.dev' });
  if (!developer) {
    developer = await User.create({
      name: 'Alex Kumar',
      email: 'demo.developer@freelancehub.dev',
      password: hashedPw,
      role: 'DEVELOPER',
      emailVerified: true,
      isActive: true,
    });
    await Wallet.create({ userId: developer._id, balance: 0 });
    console.log('✅ Created demo developer: demo.developer@freelancehub.dev / Demo@12345');
  } else {
    console.log('ℹ️  Demo developer already exists');
  }

  let client = await User.findOne({ email: 'demo.client@freelancehub.dev' });
  if (!client) {
    client = await User.create({
      name: 'Priya Sharma',
      email: 'demo.client@freelancehub.dev',
      password: hashedPw,
      role: 'CLIENT',
      emailVerified: true,
      isActive: true,
    });
    await Wallet.create({ userId: client._id, balance: 50000 });
    console.log('✅ Created demo client: demo.client@freelancehub.dev / Demo@12345');
  } else {
    console.log('ℹ️  Demo client already exists');
  }

  // ── 2. Seed marketplace projects ─────────────────────────────────────────
  const projectSeeds = [
    {
      title: 'InvoiceFlow SaaS',
      shortDescription: 'Complete invoicing and billing SaaS with multi-tenant support, Razorpay integration, and PDF generation.',
      description: 'InvoiceFlow is a production-ready SaaS billing platform. Features include multi-tenant architecture, recurring subscriptions, custom invoice templates, GST-compliant PDF export, Razorpay & Stripe payment gateways, real-time dashboard with analytics, role-based access, and a public API.',
      category: 'SaaS',
      price: 7999,
      techStack: ['React', 'Node.js', 'MongoDB', 'Razorpay', 'Tailwind CSS', 'Socket.IO'],
      features: ['Multi-tenant', 'Recurring billing', 'PDF invoices', 'Real-time analytics', 'Public API'],
      totalSales: 5,
      ratingAverage: 4.6,
      ratingCount: 8,
      reviewCount: 5,
      status: 'ACTIVE',
      liveDemoUrl: 'https://invoiceflow-demo.vercel.app',
      repoUrl: 'https://github.com/demo/invoiceflow',
      thumbnailUrl: '',
      licenseType: 'EXTENDED',
    },
    {
      title: 'GrocyMart Mobile App',
      shortDescription: 'Full-stack grocery delivery app for Android & iOS with real-time tracking and payment integration.',
      description: 'GrocyMart is a complete grocery delivery application built with React Native and Node.js. Features include product catalogue, cart management, multiple payment methods (UPI, Card, COD), real-time driver tracking with Google Maps, push notifications, order history, and an admin panel for managing inventory.',
      category: 'Mobile App',
      price: 5499,
      techStack: ['React Native', 'Node.js', 'MongoDB', 'Google Maps', 'Firebase', 'Expo'],
      features: ['Real-time tracking', 'Push notifications', 'Admin panel', 'Multi-payment', 'Order management'],
      totalSales: 3,
      ratingAverage: 4.2,
      ratingCount: 5,
      reviewCount: 3,
      status: 'ACTIVE',
      liveDemoUrl: '',
      repoUrl: 'https://github.com/demo/grocymart',
      thumbnailUrl: '',
      licenseType: 'STANDARD',
    },
    {
      title: 'TaskBoard Pro',
      shortDescription: 'Trello-inspired project management web app with Kanban boards, team collaboration, and time tracking.',
      description: 'TaskBoard Pro is a feature-rich project management tool similar to Trello and Jira. Includes drag-and-drop Kanban boards, task assignments, due dates, file attachments, time tracking, team chat, and progress reports. Built with React, TypeScript, and a Node.js REST API.',
      category: 'Web Application',
      price: 3999,
      techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Socket.IO', 'Tailwind CSS'],
      features: ['Drag-and-drop Kanban', 'Time tracking', 'Team chat', 'File attachments', 'Reports'],
      totalSales: 8,
      ratingAverage: 4.8,
      ratingCount: 12,
      reviewCount: 8,
      status: 'ACTIVE',
      liveDemoUrl: 'https://taskboard-demo.netlify.app',
      repoUrl: 'https://github.com/demo/taskboard-pro',
      thumbnailUrl: '',
      licenseType: 'STANDARD',
    },
  ];

  let projectsCreated = 0;
  for (const seed of projectSeeds) {
    const exists = await Project.findOne({ title: seed.title, ownerId: developer._id });
    if (!exists) {
      await Project.create({ ...seed, ownerId: developer._id });
      projectsCreated++;
    }
  }
  console.log(`✅ Marketplace projects: ${projectsCreated} created, ${projectSeeds.length - projectsCreated} already existed`);

  // ── 3. Seed open jobs ─────────────────────────────────────────────────────
  const jobSeeds = [
    {
      title: 'Build a React + Node.js E-Commerce Platform',
      description: 'We need a complete e-commerce solution with product listings, shopping cart, Razorpay checkout, order management, and an admin dashboard. Must be mobile-responsive and use MongoDB as the database. Deliverables: source code, README, and deployment guide.',
      budget: 25000,
      duration: '4-6 weeks',
      techSkills: ['React', 'Node.js', 'MongoDB', 'Razorpay', 'Tailwind CSS'],
      category: 'Web Development',
      status: 'OPEN',
    },
    {
      title: 'Flutter Mobile App for Fitness Tracking',
      description: 'Create a cross-platform fitness tracking app using Flutter. Features: workout logging, calorie counter, progress charts, social sharing, and push notifications. Must work on both Android and iOS. Firebase backend preferred.',
      budget: 18000,
      duration: '3-4 weeks',
      techSkills: ['Flutter', 'Dart', 'Firebase', 'REST API'],
      category: 'Mobile Development',
      status: 'OPEN',
    },
    {
      title: 'DevOps Engineer for CI/CD Pipeline Setup',
      description: 'Looking for an experienced DevOps engineer to set up a complete CI/CD pipeline using GitHub Actions, Docker, and AWS/GCP. Must include automated testing, staging environment, and production deployment with zero downtime. Documentation required.',
      budget: 15000,
      duration: '2-3 weeks',
      techSkills: ['Docker', 'GitHub Actions', 'AWS', 'Linux', 'Nginx'],
      category: 'DevOps',
      status: 'OPEN',
    },
  ];

  let jobsCreated = 0;
  for (const seed of jobSeeds) {
    const exists = await Task.findOne({ title: seed.title, clientId: client._id });
    if (!exists) {
      await Task.create({ ...seed, clientId: client._id });
      jobsCreated++;
    }
  }
  console.log(`✅ Jobs: ${jobsCreated} created, ${jobSeeds.length - jobsCreated} already existed`);

  console.log('\n🎉 Seed complete! Demo accounts:');
  console.log('   Developer: demo.developer@freelancehub.dev  /  Demo@12345');
  console.log('   Client:    demo.client@freelancehub.dev      /  Demo@12345');

  await mongoose.disconnect();
  console.log('✅ Disconnected');
}

run().catch((err) => {
  console.error('❌ Seed error:', err.message);
  process.exit(1);
});
