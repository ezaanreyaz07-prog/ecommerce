const express = require('express');
const {
  getProfile,
  updateProfile,
  changePassword,
  getUsers,
  updateUserRole,
  deleteUser
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { handleValidation, userValidation } = require('../middleware/validator');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, userValidation.updateProfile, handleValidation, updateProfile);
router.put('/change-password', protect, userValidation.changePassword, handleValidation, changePassword);
router.get('/', protect, adminOnly, userValidation.pagination, handleValidation, getUsers);
router.put('/:id/role', protect, adminOnly, userValidation.updateRole, handleValidation, updateUserRole);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
