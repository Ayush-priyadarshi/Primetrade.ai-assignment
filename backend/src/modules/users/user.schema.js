import { z } from 'zod';

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain one uppercase letter')
  .regex(/[a-z]/, 'Password must contain one lowercase letter')
  .regex(/[0-9]/, 'Password must contain one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain one special character');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: passwordRule
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});
