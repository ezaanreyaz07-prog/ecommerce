const Order = require('../schemas/order.schema');
const User = require('../schemas/user.schema');
const Product = require('../schemas/product.schema');

const orderStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const paymentMethods = ['card', 'upi', 'cod'];
const paymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seedOrders() {
  const users = await User.find({ role: 'user' }).limit(10);
  const products = await Product.find({ isActive: true }).limit(30);

  const docs = [];
  for (let i = 0; i < 20; i += 1) {
    const user = users[i % users.length];
    const itemCount = 1 + Math.floor(Math.random() * 3);
    const selected = products.slice(i, i + itemCount);

    const items = selected.map((p) => {
      const qty = 1 + Math.floor(Math.random() * 2);
      return {
        productId: p._id,
        name: p.name,
        image: p.images[0]?.url,
        price: p.price,
        quantity: qty,
        variant: 'Default',
        subtotal: p.price * qty
      };
    });

    const subtotal = items.reduce((sum, it) => sum + it.subtotal, 0);
    const shippingCharge = subtotal > 1000 ? 0 : 60;
    const tax = Math.round(subtotal * 0.18);
    const discount = i % 4 === 0 ? Math.round(subtotal * 0.05) : 0;
    const total = subtotal + shippingCharge + tax - discount;

    const createdAt = new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000);
    const paymentStatus = i < 5 ? 'paid' : pick(paymentStatuses);

    docs.push({
      userId: user._id,
      items,
      shippingAddress: {
        fullName: user.name,
        phone: user.phone || '9999999999',
        street: user.address?.street || 'Main Road',
        city: user.address?.city || 'Mumbai',
        state: user.address?.state || 'Maharashtra',
        pincode: user.address?.pincode || '400001',
        country: 'India'
      },
      paymentMethod: pick(paymentMethods),
      paymentStatus,
      orderStatus: paymentStatus === 'paid' ? pick(orderStatuses.slice(1, 4)) : pick(orderStatuses),
      subtotal,
      shippingCharge,
      shipping: shippingCharge,
      tax,
      discount,
      total,
      razorpayOrderId: paymentStatus === 'paid' ? `order_seed_${i + 1000}` : undefined,
      createdAt,
      updatedAt: createdAt
    });
  }

  return Order.insertMany(docs, { ordered: false });
}

module.exports = seedOrders;
