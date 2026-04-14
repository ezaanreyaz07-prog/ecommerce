const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { sendSuccess } = require('../utils/apiResponse');

const dashboard = async (req, res, next) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [revenueAgg, ordersToday, totalUsers, totalProducts, statusBreakdown] = await Promise.all([
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, totalRevenue: { $sum: '$total' } } }]),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      User.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }])
    ]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const revenueByDay = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const orderStatusBreakdown = statusBreakdown.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    return sendSuccess(res, 'Dashboard metrics fetched successfully', {
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      ordersToday,
      totalUsers,
      totalProducts,
      revenueByDay,
      orderStatusBreakdown
    });
  } catch (error) {
    return next(error);
  }
};

const revenueReport = async (req, res, next) => {
  try {
    const from = req.query.from ? new Date(req.query.from) : new Date('1970-01-01');
    const to = req.query.to ? new Date(req.query.to) : new Date();
    to.setHours(23, 59, 59, 999);

    const report = await Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          createdAt: { $gte: from, $lte: to }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return sendSuccess(res, 'Revenue report fetched successfully', { from, to, report });
  } catch (error) {
    return next(error);
  }
};

module.exports = { dashboard, revenueReport };
