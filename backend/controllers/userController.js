const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const sanitize = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  isActive: user.isActive,
  createdAt: user.createdAt
});

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) return sendError(res, 'User not found', 404);
    return sendSuccess(res, 'Profile fetched successfully', { user: sanitize(user) });
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const updates = {
      name: req.body.name,
      phone: req.body.phone,
      address: req.body.address
    };

    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });

    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, 'Profile updated successfully', { user: sanitize(user) });
  } catch (error) {
    return next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    if (!user) return sendError(res, 'User not found', 404);

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return sendError(res, 'Old password is incorrect', 400);

    user.password = await bcrypt.hash(newPassword, 12);
    user.refreshTokens = [];
    await user.save();

    return sendSuccess(res, 'Password changed successfully', {});
  } catch (error) {
    return next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({ isActive: true }).select('-password -refreshTokens').skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments({ isActive: true })
    ]);

    return sendSuccess(res, 'Users fetched successfully', { users }, 200, {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    return next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, 'User role updated', { user: sanitize(user) });
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, 'User deleted successfully', { userId: user._id });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getProfile, updateProfile, changePassword, getUsers, updateUserRole, deleteUser };
