const express = require('express');
const { createPaymentOrder, verifyPayment, webhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidation, paymentValidation } = require('../middleware/validator');

const router = express.Router();

router.post('/create-order', protect, paymentValidation.createOrder, handleValidation, createPaymentOrder);
router.post('/verify', protect, paymentValidation.verify, handleValidation, verifyPayment);
router.post('/webhook', webhook);

module.exports = router;
