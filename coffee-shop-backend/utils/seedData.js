const dotenv = require('dotenv');
const connectDB = require('../config/db');

const User = require('../models/User');
const Coffee = require('../models/Coffee');
const Order = require('../models/Order');

dotenv.config();

const run = async () => {
  await connectDB();

  await Order.deleteMany();
  await Coffee.deleteMany();
  await User.deleteMany();

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@coffee.test',
    phone: '+70000000001',
    password: 'admin123',
    role: 'admin'
  });

  const barista = await User.create({
    name: 'Barista',
    email: 'barista@coffee.test',
    phone: '+70000000002',
    password: 'barista123',
    role: 'barista'
  });

  const user = await User.create({
    name: 'User',
    email: 'user@coffee.test',
    phone: '+70000000003',
    password: 'user123',
    role: 'user'
  });

  await Coffee.insertMany([
    { name: 'Эспрессо', description: 'Классический шот', price: 120, category: 'espresso', size: 'small', isAvailable: true },
    { name: 'Капучино', description: 'Молочная пена', price: 190, category: 'cappuccino', size: 'medium', isAvailable: true },
    { name: 'Латте', description: 'Больше молока', price: 210, category: 'latte', size: 'large', isAvailable: true },
    { name: 'Американо', description: 'Эспрессо + вода', price: 150, category: 'americano', size: 'medium', isAvailable: true }
  ]);

  console.log('Seed готов!');
  console.log('Admin:', admin.email, 'pass=admin123');
  console.log('Barista:', barista.email, 'pass=barista123');
  console.log('User:', user.email, 'pass=user123');

  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
