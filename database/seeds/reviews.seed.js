const Review = require('../schemas/review.schema');
const Product = require('../schemas/product.schema');
const User = require('../schemas/user.schema');
const Order = require('../schemas/order.schema');

const titles = ['Excellent Quality', 'Value for Money', 'Satisfied Purchase', 'Good but can improve', 'Highly Recommended'];
const bodies = [
  'Product quality is very good and delivery was quick. Packaging was secure and overall experience was smooth.',
  'Met expectations for the price. Build and finish are nice, and the item performs reliably for daily use.',
  'I liked the design and usability. Would recommend this to friends and family for regular usage.',
  'Decent product. A few minor improvements are possible but still a good buy in this price range.',
  'Really impressed by quality and support. Planning to buy more items from this store soon.'
];

function weightedRating() {
  const roll = Math.random();
  if (roll < 0.55) return 5;
  if (roll < 0.8) return 4;
  if (roll < 0.93) return 3;
  if (roll < 0.98) return 2;
  return 1;
}

async function seedReviews() {
  const products = await Product.find({ isActive: true });
  const users = await User.find({ role: 'user' });
  const paidOrders = await Order.find({ paymentStatus: 'paid' });

  const docs = [];

  products.forEach((product, index) => {
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i += 1) {
      const user = users[(index + i) % users.length];
      const matchingOrder = paidOrders.find((order) =>
        String(order.userId) === String(user._id) &&
        order.items.some((item) => String(item.productId) === String(product._id))
      );

      docs.push({
        productId: product._id,
        userId: user._id,
        orderId: matchingOrder?._id,
        rating: weightedRating(),
        title: titles[(index + i) % titles.length],
        body: bodies[(index + i) % bodies.length],
        images: [`https://picsum.photos/seed/review-${index}-${i}/500/500`],
        isVerified: Boolean(matchingOrder),
        helpful: Math.floor(Math.random() * 50)
      });
    }
  });

  return Review.insertMany(docs, { ordered: false });
}

module.exports = seedReviews;
