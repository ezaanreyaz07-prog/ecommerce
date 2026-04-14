const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../backend/.env') });
const { connectDB, disconnectDB } = require('../config/mongoose.config');

const User = require('../schemas/user.schema');
const Product = require('../schemas/product.schema');
const Order = require('../schemas/order.schema');
const OrderItem = require('../schemas/orderItem.schema');
const Payment = require('../schemas/payment.schema');
const Cart = require('../schemas/cart.schema');
const Review = require('../schemas/review.schema');
const Category = require('../schemas/category.schema');

const seedUsers = require('./users.seed');
const seedProducts = require('./products.seed');
const seedOrders = require('./orders.seed');
const seedReviews = require('./reviews.seed');

const categoryDocs = [
  'Electronics',
  'Clothing',
  'Footwear',
  'Books',
  'Home & Kitchen',
  'Sports & Fitness',
  'Beauty & Personal Care',
  'Toys & Games'
].map((name) => ({
  name,
  description: `Explore premium ${name.toLowerCase()} products`,
  image: `https://picsum.photos/seed/${encodeURIComponent(name)}/600/400`,
  isActive: true
}));

async function runSeed() {
  try {
    await connectDB();

    if (process.env.DROP === 'true' || process.env.NODE_ENV !== 'production') {
      console.log('Dropping existing collections (dev only)...');
      await Promise.all([
        User.deleteMany({}),
        Product.deleteMany({}),
        Order.deleteMany({}),
        OrderItem.deleteMany({}),
        Payment.deleteMany({}),
        Cart.deleteMany({}),
        Review.deleteMany({}),
        Category.deleteMany({})
      ]);
    }

    console.log('Seeding categories...');
    await Category.insertMany(categoryDocs, { ordered: false });

    console.log('Seeding users...');
    const users = await seedUsers();
    console.log(`Seeded users: ${users.length}`);

    console.log('Seeding products...');
    const products = await seedProducts();
    console.log(`Seeded products: ${products.length}`);

    console.log('Seeding orders...');
    const orders = await seedOrders();
    console.log(`Seeded orders: ${orders.length}`);

    console.log('Seeding reviews...');
    const reviews = await seedReviews();
    console.log(`Seeded reviews: ${reviews.length}`);

    console.log('✅ Seed complete');
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

runSeed();
