const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrdersAdmin,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { handleValidation, orderValidation } = require('../middleware/validator');

const router = express.Router();

router.use(protect);
router.post('/', orderValidation.create, handleValidation, createOrder);
router.get('/', getMyOrders);
router.get('/admin/all', adminOnly, getAllOrdersAdmin);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', adminOnly, orderValidation.updateStatus, handleValidation, updateOrderStatus);

module.exports = router;
