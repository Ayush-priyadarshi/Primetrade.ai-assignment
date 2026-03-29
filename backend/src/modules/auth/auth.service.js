import { ROLES } from '../../constants/roles.js';
import { ApiError } from '../../utils/apiError.js';
import { signToken } from '../../utils/jwt.js';
import { User } from '../users/user.model.js';

const buildAuthPayload = (user) => ({
  token: signToken({
    sub: user._id.toString(),
    role: user.role
  }),
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  }
});

export const registerUser = async (payload) => {
  const existingUser = await User.findOne({ email: payload.email.toLowerCase() });

  if (existingUser) {
    throw new ApiError(409, 'User already exists with this email');
  }

  const user = await User.create({
    name: payload.name,
    email: payload.email.toLowerCase(),
    password: payload.password,
    role: ROLES.USER
  });

  return buildAuthPayload(user);
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return buildAuthPayload(user);
};
