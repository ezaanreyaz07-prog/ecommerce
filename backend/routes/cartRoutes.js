const express = require('express');
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidation, cartValidation } = require('../middleware/validator');

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post('/add', cartValidation.add, handleValidation, addToCart);
router.put('/update', cartValidation.update, handleValidation, updateCartItem);
router.delete('/remove/:productId', removeCartItem);
router.delete('/clear', clearCart);

module.exports = router;
