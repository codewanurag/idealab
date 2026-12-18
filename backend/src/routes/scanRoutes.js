import { Router } from 'express';
import {
  createScan,
  deleteScan,
  getScanById,
  getScanStatus,
  listScans,
} from '../controllers/scanController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { scanRateLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.use(requireAuth);

router.post('/', scanRateLimiter, createScan);
router.get('/', listScans);
router.get('/:id/status', getScanStatus);
router.get('/:id', getScanById);
router.delete('/:id', deleteScan);

export default router;
