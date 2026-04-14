const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  isActive: user.isActive,
  createdAt: user.createdAt
});

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return sendError(res, 'Email already exists', 409);

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email: email.toLowerCase(), password: hashed, role: 'user' });

    const accessToken = generateAccessToken({ id: user._id, role: user.role, email: user.email });
    return sendSuccess(res, 'User registered successfully', { accessToken, user: sanitizeUser(user) }, 201);
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), isActive: true }).select('+password');
    if (!user) return sendError(res, 'Invalid credentials', 401);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return sendError(res, 'Invalid credentials', 401);

    const payload = { id: user._id, role: user.role, email: user.email };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const decoded = jwt.decode(refreshToken);
    user.refreshTokens.push({ token: refreshToken, expiresAt: new Date(decoded.exp * 1000) });
    await user.save();

    return sendSuccess(res, 'Login successful', {
      accessToken,
      refreshToken,
      user: sanitizeUser(user)
    });
  } catch (error) {
    return next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendError(res, 'Refresh token required', 400);

    const user = await User.findOne({ 'refreshTokens.token': refreshToken });
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((tokenObj) => tokenObj.token !== refreshToken);
      await user.save();
    }

    return sendSuccess(res, 'Logged out successfully', {});
  } catch (error) {
    return next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return sendError(res, 'Refresh token required', 400);

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) return sendError(res, 'Invalid refresh token', 401);

    const exists = user.refreshTokens.some((tokenObj) => tokenObj.token === token && tokenObj.expiresAt > new Date());
    if (!exists) return sendError(res, 'Refresh token expired or revoked', 401);

    const accessToken = generateAccessToken({ id: user._id, role: user.role, email: user.email });
    return sendSuccess(res, 'New access token issued', { accessToken });
  } catch (error) {
    return sendError(res, 'Invalid or expired refresh token', 401);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
    if (!user) return sendSuccess(res, 'If the email exists, a reset link has been sent', {});

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: `<p>You requested a password reset.</p><p>Use this link within 30 minutes: <a href="${resetUrl}">${resetUrl}</a></p>`
    });

    return sendSuccess(res, 'If the email exists, a reset link has been sent', {});
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() }
    }).select('+password');

    if (!user) return sendError(res, 'Reset token is invalid or expired', 400);

    user.password = await bcrypt.hash(req.body.password, 12);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = [];
    await user.save();

    return sendSuccess(res, 'Password reset successful', {});
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword };
