import { Router } from 'express';
import PaginationMockController from '../controllers/paginationMockController.js';

const router = Router();

router.get('/rate-limited', PaginationMockController.getRateLimitedPage);
router.post('/rate-limited/reset', PaginationMockController.resetRateLimitedPage);

export default router;
