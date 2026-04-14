const express = require('express');
const { dashboard, revenueReport } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/dashboard', dashboard);
router.get('/revenue', revenueReport);

module.exports = router;
