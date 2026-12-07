/**
 * Populates the database with demo farmers, consumers, and products.
 * Run with: npm run seed
 * Run with --destroy flag to wipe all collections instead: node utils/seeder.js --destroy
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const seedData = async () => {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || !demoPassword.trim()) {
    console.error(
      'SEED_DEMO_PASSWORD is required to seed demo accounts. Set it in backend/.env.'
    );
    process.exit(1);
  }

  await connectDB();

  await User.deleteMany();
  await Product.deleteMany();
  await Order.deleteMany();

  const farmers = await User.create([
    {
      name: 'Ramesh Patil',
      email: 'ramesh@agrilink.test',
      password: demoPassword,
      role: 'farmer',
      phone: '9876543210',
      farmName: 'Patil Organic Farms',
      address: { street: 'Village Road', city: 'Indore', state: 'Madhya Pradesh', pincode: '452001' },
      location: { type: 'Point', coordinates: [75.8577, 22.7196] }, // Indore
    },
    {
      name: 'Sunita Devi',
      email: 'sunita@agrilink.test',
      password: demoPassword,
      role: 'farmer',
      phone: '9876543211',
      farmName: 'Devi Dairy & Farms',
      address: { street: 'Main Bazaar', city: 'Ujjain', state: 'Madhya Pradesh', pincode: '456001' },
      location: { type: 'Point', coordinates: [75.7849, 23.1793] }, // Ujjain
    },
  ]);

  const consumer = await User.create({
    name: 'Anita Sharma',
    email: 'anita@agrilink.test',
    password: demoPassword,
    role: 'consumer',
    phone: '9876500000',
    address: { street: 'MG Road', city: 'Indore', state: 'Madhya Pradesh', pincode: '452001' },
    location: { type: 'Point', coordinates: [75.8931, 22.7245] },
  });

  await Product.create([
    {
      farmer: farmers[0]._id,
      name: 'Fresh Tomatoes',
      description: 'Vine-ripened tomatoes, harvested this morning.',
      category: 'vegetables',
      price: 30,
      unit: 'kg',
      quantityAvailable: 200,
      isOrganic: true,
      location: { type: 'Point', coordinates: [75.8577, 22.7196], city: 'Indore', state: 'Madhya Pradesh' },
    },
    {
      farmer: farmers[0]._id,
      name: 'Basmati Rice',
      description: 'Premium long-grain basmati rice, 2024 harvest.',
      category: 'grains',
      price: 90,
      unit: 'kg',
      quantityAvailable: 500,
      location: { type: 'Point', coordinates: [75.8577, 22.7196], city: 'Indore', state: 'Madhya Pradesh' },
    },
    {
      farmer: farmers[1]._id,
      name: 'A2 Cow Milk',
      description: 'Farm-fresh A2 milk from grass-fed cows, delivered daily.',
      category: 'dairy',
      price: 70,
      unit: 'litre',
      quantityAvailable: 100,
      isOrganic: true,
      location: { type: 'Point', coordinates: [75.7849, 23.1793], city: 'Ujjain', state: 'Madhya Pradesh' },
    },
  ]);

  console.log('Seed data inserted successfully:');
  console.log(`  Farmers: ${farmers.map((f) => f.email).join(', ')}`);
  console.log(`  Consumer: ${consumer.email}`);
  console.log('  Demo accounts use the configured SEED_DEMO_PASSWORD');

  process.exit();
};

const destroyData = async () => {
  await connectDB();
  await User.deleteMany();
  await Product.deleteMany();
  await Order.deleteMany();
  console.log('All data destroyed');
  process.exit();
};

if (process.argv.includes('--destroy')) {
  destroyData();
} else {
  seedData();
}
