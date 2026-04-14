const Category = require('../schemas/category.schema');
const Product = require('../schemas/product.schema');

const productCatalog = {
  Electronics: ['Smartphone Pro Max', 'Gaming Laptop X15', 'True Wireless Earbuds', 'Fast Charger 65W', 'Smart Watch Fit', 'Bluetooth Speaker Mini', '4K Action Camera', 'Wireless Keyboard'],
  Clothing: ['Cotton Casual Shirt', 'Linen Kurta Set', 'Denim Jacket Classic', 'Slim Fit Jeans', 'Polo T-Shirt', 'Winter Hoodie'],
  Footwear: ['Running Sneakers', 'Leather Sandals', 'Canvas Shoes', 'Trail Boots'],
  Books: ['Atomic Habits Hindi', 'Node.js Mastery', 'Deep Work', 'The Alchemist'],
  'Home & Kitchen': ['Mixer Grinder 750W', 'Pressure Cooker 5L', 'Premium Bedsheet', 'Non-stick Cookware Set'],
  'Sports & Fitness': ['Adjustable Dumbbells', 'Yoga Mat Pro', 'Cricket Bat Kashmir', 'Resistance Band Set'],
  'Beauty & Personal Care': ['Face Serum Vitamin C', 'Hair Dryer Pro', 'Trimmer Kit', 'Sunscreen SPF50'],
  'Toys & Games': ['Remote Control Car', 'STEM Building Kit', 'Puzzle Board Game', 'Soft Toy Panda']
};

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const priceByCategory = {
  Electronics: [1500, 120000],
  Clothing: [700, 6000],
  Footwear: [900, 7000],
  Books: [250, 1500],
  'Home & Kitchen': [500, 12000],
  'Sports & Fitness': [600, 15000],
  'Beauty & Personal Care': [300, 5000],
  'Toys & Games': [250, 7000]
};

const genericTags = ['premium', 'best-seller', 'new-arrival', 'durable', 'india'];

async function seedProducts() {
  const categories = await Category.find({});
  const categoryMap = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  const docs = [];
  Object.entries(productCatalog).forEach(([categoryName, names], groupIdx) => {
    names.forEach((name, idx) => {
      const [minPrice, maxPrice] = priceByCategory[categoryName];
      const price = randomInt(minPrice, maxPrice);
      const comparePrice = Math.round(price * (1 + randomInt(10, 30) / 100));
      const rating = Number((Math.random() * 1.5 + 3.5).toFixed(1));

      docs.push({
        name,
        description: `${name} is crafted for modern Indian customers, balancing quality, performance, and value for daily use across urban and semi-urban lifestyles.`,
        shortDesc: `Top-rated ${categoryName.toLowerCase()} product with premium quality.`,
        price,
        comparePrice,
        category: categoryMap[categoryName],
        brand: ['Nova', 'Astra', 'UrbanX', 'PrimeOne'][idx % 4],
        images: [
          { url: `https://picsum.photos/seed/${groupIdx}-${idx}-1/800/600`, alt: `${name} image 1`, isPrimary: true },
          { url: `https://picsum.photos/seed/${groupIdx}-${idx}-2/800/600`, alt: `${name} image 2`, isPrimary: false },
          { url: `https://picsum.photos/seed/${groupIdx}-${idx}-3/800/600`, alt: `${name} image 3`, isPrimary: false }
        ],
        variants: [{ name: 'Color', options: ['Black', 'Blue', 'White'] }, { name: 'Size', options: ['S', 'M', 'L', 'XL'] }],
        stock: randomInt(5, 100),
        sold: randomInt(0, 500),
        sku: `SKU-${groupIdx}${idx}${randomInt(1000, 9999)}`,
        weight: randomInt(100, 3000),
        tags: [...genericTags.slice(0, 3), categoryName.toLowerCase().replace(/\s+/g, '-')],
        ratings: [],
        avgRating: rating,
        reviewCount: randomInt(10, 500),
        isFeatured: idx % 3 === 0,
        isActive: true
      });
    });
  });

  return Product.insertMany(docs, { ordered: false });
}

module.exports = seedProducts;
