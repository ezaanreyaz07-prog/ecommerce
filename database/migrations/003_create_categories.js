const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../backend/.env') });
const { connectDB, disconnectDB } = require('../config/mongoose.config');
const Category = require('../schemas/category.schema');

const defaults = [
  'Electronics',
  'Clothing',
  'Footwear',
  'Books',
  'Home & Kitchen',
  'Sports & Fitness',
  'Beauty & Personal Care',
  'Toys & Games'
];

async function createCategories() {
  await connectDB();

  const count = await Category.countDocuments();
  if (count > 0) {
    console.log('Categories already exist, skipping');
    return;
  }

  const docs = defaults.map((name) => ({
    name,
    description: `Explore premium ${name.toLowerCase()} products`,
    image: `https://picsum.photos/seed/${encodeURIComponent(name)}/600/400`,
    isActive: true
  }));

  const inserted = await Category.insertMany(docs, { ordered: false });
  console.log(`Inserted categories: ${inserted.length}`);
}

createCategories()
  .then(async () => {
    await disconnectDB();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Category migration failed:', err.message);
    await disconnectDB();
    process.exit(1);
  });
