const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../backend/.env') });
const { connectDB, disconnectDB } = require('../config/mongoose.config');

const User = require('../schemas/user.schema');
const Category = require('../schemas/category.schema');
const Product = require('../schemas/product.schema');
const Cart = require('../schemas/cart.schema');
const Order = require('../schemas/order.schema');
const OrderItem = require('../schemas/orderItem.schema');
const Payment = require('../schemas/payment.schema');
const Review = require('../schemas/review.schema');

const models = [User, Category, Product, Cart, Order, OrderItem, Payment, Review];

async function recreateIndexes() {
  await connectDB();
  for (const model of models) {
    const collection = model.collection;
    const existing = await collection.indexes();
    for (const idx of existing) {
      if (idx.name !== '_id_') {
        await collection.dropIndex(idx.name);
        console.log(`[${model.modelName}] dropped index: ${idx.name}`);
      }
    }

    await model.syncIndexes();
    const created = await collection.indexes();
    created.forEach((idx) => console.log(`[${model.modelName}] index: ${idx.name}`));
  }
}

recreateIndexes()
  .then(async () => {
    console.log('✅ Index migration completed');
    await disconnectDB();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('❌ Index migration failed:', err.message);
    await disconnectDB();
    process.exit(1);
  });
