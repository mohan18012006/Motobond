function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  let statusCode = Number.isInteger(err.status) ? err.status : 500;
  let message = err.message || 'An unexpected server error occurred';

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    statusCode = 400;
  }
  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with that unique value already exists';
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(message);
  }

  res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production' && statusCode === 500
        ? 'An unexpected server error occurred'
        : message,
  });
}

module.exports = { notFound, errorHandler };
