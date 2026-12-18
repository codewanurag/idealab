import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error('JWT_SECRET must be at least 32 characters in production.');
}

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-this-secret-before-production-32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'accesscheck_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || isProduction,
  scanMaxPages: Math.min(Math.max(Number(process.env.SCAN_MAX_PAGES || 5), 1), 10),
  scanPageTimeoutMs: Number(process.env.SCAN_PAGE_TIMEOUT_MS || 15000),
  scanTotalTimeoutMs: Number(process.env.SCAN_TOTAL_TIMEOUT_MS || 90000),
  scanMaxConcurrent: Math.max(Number(process.env.SCAN_MAX_CONCURRENT || 2), 1),
  playwrightExecutablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '',
};
