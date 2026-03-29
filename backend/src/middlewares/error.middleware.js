import { ZodError } from 'zod';

import { ApiError } from '../utils/apiError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.flatten().fieldErrors
    });
  }

  const statusCode = error instanceof ApiError ? error.statusCode : 500;

  return res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(error.details ? { errors: error.details } : {})
  });
};
