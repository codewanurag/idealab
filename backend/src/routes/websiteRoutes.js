import { Router } from 'express';
import { createWebsite, deleteWebsite, listWebsites } from '../controllers/websiteController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listWebsites);
router.post('/', createWebsite);
router.delete('/:id', deleteWebsite);

export default router;
