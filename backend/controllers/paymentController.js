const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const sendEmail = require('../utils/sendEmail');

const createPaymentOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ _id: orderId, userId: req.user.id });
    if (!order) return sendError(res, 'Order not found', 404);

    const razorOrder = await razorpay.orders.create({
      amount: Math.round(order.total * 100),
      currency: 'INR',
      receipt: `order_${order._id}`
    });

    order.razorpayOrderId = razorOrder.id;
    await order.save();

    await Payment.create({
      orderId: order._id,
      userId: req.user.id,
      razorpayOrderId: razorOrder.id,
      amount: razorOrder.amount,
      currency: razorOrder.currency,
      status: 'created'
    });

    return sendSuccess(res, 'Razorpay order created', {
      razorpayOrderId: razorOrder.id,
      amount: razorOrder.amount,
      currency: razorOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    return next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expected !== razorpaySignature) return sendError(res, 'Payment signature verification failed', 400);

    const payment = await Payment.findOne({ razorpayOrderId, userId: req.user.id });
    if (!payment) return sendError(res, 'Payment record not found', 404);

    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = 'paid';
    await payment.save();

    const order = await Order.findById(payment.orderId);
    if (order) {
      order.paymentStatus = 'paid';
      order.orderStatus = 'processing';
      await order.save();
    }

    const user = await User.findById(req.user.id);
    if (user) {
      await sendEmail({
        to: user.email,
        subject: 'Payment Confirmation',
        html: `<p>Your payment for order <strong>${order?._id}</strong> was successful.</p>`
      });
    }

    return sendSuccess(res, 'Payment verified', { success: true, message: 'Payment verified' });
  } catch (error) {
    return next(error);
  }
};

const webhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (signature !== expected) return sendError(res, 'Invalid webhook signature', 400);

    const event = req.body.event;
    const payload = req.body.payload?.payment?.entity || {};

    if (event === 'payment.captured') {
      await Payment.findOneAndUpdate({ razorpayPaymentId: payload.id }, { status: 'paid' });
    } else if (event === 'payment.failed') {
      await Payment.findOneAndUpdate({ razorpayOrderId: payload.order_id }, { status: 'failed' });
    } else if (event === 'refund.processed') {
      await Payment.findOneAndUpdate({ razorpayPaymentId: payload.payment_id }, { status: 'refunded' });
    }

    return sendSuccess(res, 'Webhook processed', {});
  } catch (error) {
    return next(error);
  }
};

module.exports = { createPaymentOrder, verifyPayment, webhook };
