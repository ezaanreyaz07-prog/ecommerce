const { sendError } = require('../utils/apiResponse');

const notFound = (req, res) => sendError(res, `Route not found: ${req.originalUrl}`, 404);

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  const response = {
    success: false,
    message
  };

  if (err.errors) response.errors = err.errors;
  if (process.env.NODE_ENV !== 'production') response.stack = err.stack;

  res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
