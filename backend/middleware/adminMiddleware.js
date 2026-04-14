const { sendError } = require('../utils/apiResponse');

const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') return sendError(res, 'Forbidden: admin access required', 403);
  return next();
};

module.exports = { adminOnly };
