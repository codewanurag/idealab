import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Name is required.' })
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name must be 100 characters or fewer.'),
    email: z
      .string({ required_error: 'Email is required.' })
      .trim()
      .toLowerCase()
      .email('Enter a valid email address.'),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(128, 'Password must be 128 characters or fewer.'),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => data.confirmPassword === undefined || data.confirmPassword === data.password,
    {
      path: ['confirmPassword'],
      message: 'Passwords do not match.',
    },
  );

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.'),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.'),
});

export const createScanSchema = z.object({
  url: z
    .string({ required_error: 'Website URL is required.' })
    .trim()
    .min(1, 'Website URL is required.')
    .max(2048, 'URL is too long.'),
  maxPages: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional(),
});

export const createWebsiteSchema = z.object({
  url: z
    .string({ required_error: 'Website URL is required.' })
    .trim()
    .min(1, 'Website URL is required.')
    .max(2048, 'URL is too long.'),
});
