import { Router } from 'express';
import ProductController from '../controllers/productController.js';
import delayMiddleware from '../middleware/delay.js';
import paginationMiddleware from '../middleware/pagination.js';

const router = Router();

// Apply delay middleware globally to all product routes
router.use(delayMiddleware);

// Products with page-based pagination (default)
router.get('/', paginationMiddleware(10, 50), ProductController.getAllProducts);

// Products with cursor-based pagination
router.get('/cursor', ProductController.getProductsCursor);

// Products with offset-based pagination
router.get('/offset', ProductController.getProductsOffset);

// Products with multi-field sorting
router.get('/multi-sort', ProductController.getProductsMultiSort);

// Products with caching
router.get('/cached', ProductController.getProductsCached);

// Get product categories
router.get('/categories', ProductController.getCategories);

// Pagination performance testing
router.get('/performance', ProductController.getPaginationPerformance);

// Get single product
router.get('/:id', ProductController.getProduct);

export default router; 