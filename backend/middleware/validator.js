const { body, param, query, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(({ msg, path, value }) => ({ field: path, message: msg, value }))
    });
  }
  return next();
};

const authValidation = {
  register: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
    body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match')
  ],
  login: [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  forgotPassword: [body('email').isEmail().withMessage('Valid email is required')],
  resetPassword: [
    param('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars')
  ]
};

const productValidation = {
  create: [
    body('name').notEmpty().withMessage('Product name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be positive'),
    body('category').notEmpty().withMessage('Category is required'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be non-negative'),
    body('images').isArray({ min: 1 }).withMessage('At least one image is required')
  ],
  update: [param('id').isMongoId().withMessage('Invalid product id')]
};

const cartValidation = {
  add: [
    body('productId').isMongoId().withMessage('Invalid product id'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
  ],
  update: [
    body('productId').isMongoId().withMessage('Invalid product id'),
    body('quantity').isInt({ min: 0 }).withMessage('Quantity must be zero or greater')
  ]
};

const orderValidation = {
  create: [
    body('shippingAddress.fullName').notEmpty().withMessage('Full name required'),
    body('shippingAddress.email').isEmail().withMessage('Valid shipping email required'),
    body('shippingAddress.phone').notEmpty().withMessage('Shipping phone required'),
    body('shippingAddress.address').notEmpty().withMessage('Shipping address required'),
    body('shippingAddress.city').notEmpty().withMessage('City required'),
    body('shippingAddress.state').notEmpty().withMessage('State required'),
    body('shippingAddress.pincode').notEmpty().withMessage('Pincode required'),
    body('paymentMethod').isIn(['card', 'upi', 'cod']).withMessage('Invalid payment method')
  ],
  updateStatus: [body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid order status')]
};

const paymentValidation = {
  createOrder: [body('orderId').isMongoId().withMessage('Invalid order id')],
  verify: [
    body('razorpayOrderId').notEmpty().withMessage('razorpayOrderId required'),
    body('razorpayPaymentId').notEmpty().withMessage('razorpayPaymentId required'),
    body('razorpaySignature').notEmpty().withMessage('razorpaySignature required')
  ]
};

const userValidation = {
  updateProfile: [
    body('name').optional().isLength({ min: 2 }).withMessage('Name too short'),
    body('phone').optional().isLength({ min: 8 }).withMessage('Phone too short')
  ],
  changePassword: [
    body('oldPassword').notEmpty().withMessage('Old password required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 chars')
  ],
  updateRole: [body('role').isIn(['user', 'admin']).withMessage('Invalid role')],
  pagination: [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be >= 1'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100')
  ]
};

module.exports = {
  handleValidation,
  authValidation,
  productValidation,
  cartValidation,
  orderValidation,
  paymentValidation,
  userValidation
};
