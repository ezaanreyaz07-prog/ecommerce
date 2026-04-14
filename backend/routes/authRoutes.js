const express = require('express');
const {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');
const { authLimiter } = require('../middleware/rateLimiter');
const { handleValidation, authValidation } = require('../middleware/validator');

const router = express.Router();

router.use(authLimiter);
router.post('/register', authValidation.register, handleValidation, register);
router.post('/login', authValidation.login, handleValidation, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', authValidation.forgotPassword, handleValidation, forgotPassword);
router.post('/reset-password/:token', authValidation.resetPassword, handleValidation, resetPassword);

module.exports = router;
