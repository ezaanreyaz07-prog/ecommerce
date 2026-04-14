const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate('items.productId');
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
};

const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    await cart.populate('items.productId');
    return sendSuccess(res, 'Cart fetched successfully', { cart });
  } catch (error) {
    return next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) return sendError(res, 'Product not found', 404);

    const cart = await getOrCreateCart(req.user.id);
    const existing = cart.items.find((item) => item.productId.toString() === productId);
    const nextQty = (existing?.quantity || 0) + Number(quantity);

    if (nextQty > product.stock) return sendError(res, 'Insufficient stock', 400);

    if (existing) {
      existing.quantity = nextQty;
    } else {
      cart.items.push({ productId, quantity, price: product.price });
    }

    await cart.save();
    await cart.populate('items.productId');
    return sendSuccess(res, 'Item added to cart', { cart });
  } catch (error) {
    return next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await getOrCreateCart(req.user.id);
    const existing = cart.items.find((item) => item.productId.toString() === productId);
    if (!existing) return sendError(res, 'Item not found in cart', 404);

    if (quantity === 0) {
      cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      if (!product || quantity > product.stock) return sendError(res, 'Insufficient stock', 400);
      existing.quantity = quantity;
    }

    await cart.save();
    await cart.populate('items.productId');
    return sendSuccess(res, 'Cart updated successfully', { cart });
  } catch (error) {
    return next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await getOrCreateCart(req.user.id);
    cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
    await cart.save();
    await cart.populate('items.productId');
    return sendSuccess(res, 'Item removed from cart', { cart });
  } catch (error) {
    return next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = [];
    await cart.save();
    return sendSuccess(res, 'Cart cleared successfully', { cart });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
