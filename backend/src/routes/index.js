import { Router } from 'express';
import authRoutes from './authRoutes.js';
import scanRoutes from './scanRoutes.js';
import websiteRoutes from './websiteRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import { prisma } from '../config/prisma.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        database: 'connected',
      },
    });
  } catch {
    res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database connection check failed.',
      },
    });
  }
});

router.use('/auth', authRoutes);
router.use('/scans', scanRoutes);
router.use('/websites', websiteRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
