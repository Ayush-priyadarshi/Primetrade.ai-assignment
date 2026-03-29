import { User } from '../modules/users/user.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { verifyToken } from '../utils/jwt.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authorization token is required');
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  const user = await User.findById(payload.sub).select('-password');

  if (!user) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  req.user = user;
  next();
});

export const authorize =
  (...allowedRoles) =>
  (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You are not allowed to access this resource'));
    }

    return next();
  };
