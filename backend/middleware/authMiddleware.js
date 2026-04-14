const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/apiResponse');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return sendError(res, 'Unauthorized: token missing', 401);

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    return sendError(res, 'Unauthorized: invalid or expired token', 401);
  }
};

module.exports = { protect };
