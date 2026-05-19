import express from 'express';
import UserController from '../controllers/userController.js';
import AuthMiddleware from '../middleware/auth.js';
import delayMiddleware from '../middleware/delay.js';
import paginationMiddleware from '../middleware/pagination.js';

const router = express.Router();

// Apply delay middleware to all routes (useful for testing)
router.use(delayMiddleware);

// Public routes with pagination middleware
router.get('/', paginationMiddleware(10, 50), UserController.getAllUsers);
router.get('/search', UserController.searchUsers);
router.get('/stats', UserController.getUserStats);
router.get('/:id', UserController.getUserById);

// Protected routes (require Bearer token)
router.post('/', AuthMiddleware.authenticate, UserController.createUser);
router.put('/:id', AuthMiddleware.authenticate, UserController.updateUser);
router.delete('/:id', AuthMiddleware.authenticate, UserController.deleteUser);

// Admin only routes
router.post('/bulk', AuthMiddleware.authenticate, AuthMiddleware.adminOnly, UserController.bulkCreateUsers);
router.post('/reset', AuthMiddleware.authenticate, AuthMiddleware.adminOnly, UserController.resetUsers);

export default router; 