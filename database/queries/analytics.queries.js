const Order = require('../schemas/order.schema');
const User = require('../schemas/user.schema');
const Product = require('../schemas/product.schema');

async function getDashboardStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [revenueAgg, ordersToday, totalUsers, totalProducts, revenueByDay, orderStatusBreakdown] = await Promise.all([
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, totalRevenue: { $sum: '$total' } } }]),
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    User.countDocuments({ isActive: true }),
    Product.countDocuments({ isActive: true }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' } } },
      { $sort: { _id: 1 } }
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }])
  ]);

  return {
    totalRevenue: revenueAgg[0]?.totalRevenue || 0,
    ordersToday,
    totalUsers,
    totalProducts,
    revenueByDay,
    orderStatusBreakdown: orderStatusBreakdown.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {})
  };
}

module.exports = { getDashboardStats };
