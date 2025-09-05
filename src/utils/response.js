class ResponseUtil {
  static success(res, data, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  static error(res, message = 'Internal Server Error', statusCode = 500, errors = null) {
    const response = {
      success: false,
      message,
      timestamp: new Date().toISOString()
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }

  static badRequest(res, message = 'Bad Request', errors = null) {
    return this.error(res, message, 400, errors);
  }

  static unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, 401);
  }

  static forbidden(res, message = 'Forbidden') {
    return this.error(res, message, 403);
  }

  static notFound(res, message = 'Not Found') {
    return this.error(res, message, 404);
  }

  static payloadTooLarge(res, message = 'File too large') {
    return this.error(res, message, 413);
  }

  static serverError(res, message = 'Internal Server Error') {
    return this.error(res, message, 500);
  }
}

// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return ResponseUtil.payloadTooLarge(res, 'File size exceeds the maximum limit');
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return ResponseUtil.badRequest(res, 'Too many files uploaded');
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return ResponseUtil.badRequest(res, 'Unexpected file field');
  }

  // Validation errors
  if (err.isJoi) {
    const errors = err.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    return ResponseUtil.badRequest(res, 'Validation failed', errors);
  }

  // AWS/Storage errors
  if (err.message.includes('AWS') || err.message.includes('S3') || err.message.includes('R2')) {
    return ResponseUtil.serverError(res, 'Storage service error');
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  return ResponseUtil.error(res, message, statusCode);
};

module.exports = {
  ResponseUtil,
  errorHandler
};
