import { env } from '../config/env.js';
import { getAuthCookieOptions, loginUser, registerUser } from '../services/auth/authService.js';
import { asyncHandler } from '../utils/errors.js';
import { loginSchema, registerSchema } from '../utils/validation.js';

export const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const { user, token } = await registerUser(input);

  res.cookie(env.cookieName, token, getAuthCookieOptions());
  res.status(201).json({
    success: true,
    data: { user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const { user, token } = await loginUser(input);

  res.cookie(env.cookieName, token, getAuthCookieOptions());
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
  });
  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully.' },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
