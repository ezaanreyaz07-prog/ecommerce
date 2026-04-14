const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const calculateTotals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 500 ? 0 : 40;
  const tax = Number((subtotal * 0.18).toFixed(2));
  const total = subtotal + shipping + tax;
  return { subtotal, shipping, tax, total };
};

const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    const cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
    if (!cart || cart.items.length === 0) return sendError(res, 'Cart is empty', 400);

    const items = [];
    for (const item of cart.items) {
      const product = item.productId;
      if (!product || !product.isActive) return sendError(res, 'One or more products are unavailable', 400);
      if (item.quantity > product.stock) return sendError(res, `Insufficient stock for ${product.name}`, 400);

      product.stock -= item.quantity;
      product.sold += item.quantity;
      await product.save();

      items.push({
        productId: product._id,
        name: product.name,
        price: item.price,
        quantity: item.quantity,
        image: product.images?.[0] || ''
      });
    }

    const totals = calculateTotals(items);
    const order = await Order.create({
      userId: req.user.id,
      items,
      shippingAddress,
      paymentMethod,
      ...totals
    });

    cart.items = [];
    await cart.save();

    return sendSuccess(res, 'Order created successfully', { order, orderId: order._id }, 201);
  } catch (error) {
    return next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments({ userId: req.user.id })
    ]);

    return sendSuccess(res, 'Orders fetched successfully', { orders }, 200, {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    return next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) return sendError(res, 'Order not found', 404);
    return sendSuccess(res, 'Order fetched successfully', { order });
  } catch (error) {
    return next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) return sendError(res, 'Order not found', 404);
    if (order.orderStatus !== 'pending') return sendError(res, 'Only pending orders can be cancelled', 400);

    order.orderStatus = 'cancelled';
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity, sold: -item.quantity }
      });
    }

    return sendSuccess(res, 'Order cancelled successfully', { order });
  } catch (error) {
    return next(error);
  }
};

const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter = {};
    if (status) filter.orderStatus = status;

    const [orders, total] = await Promise.all([
      Order.find(filter).populate('userId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter)
    ]);

    return sendSuccess(res, 'Admin orders fetched successfully', { orders }, 200, {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    return next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return sendError(res, 'Order not found', 404);

    order.orderStatus = status;
    await order.save();
    return sendSuccess(res, 'Order status updated successfully', { order });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrdersAdmin,
  updateOrderStatus
};
