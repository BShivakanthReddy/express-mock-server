import express from 'express';
import CompositeController from '../controllers/compositeController.js';
import delayMiddleware from '../middleware/delay.js';

const router = express.Router();

// Apply delay middleware to all routes (useful for testing)
router.use(delayMiddleware);

// Composite API Routes
// GET - Check existence based on parameters
router.get('/:id', CompositeController.checkExistence);

// PUT - Echo request data  
router.put('/:id', CompositeController.echoUpdate);

// POST - Echo request data
router.post('/', CompositeController.echoCreate);

export default router;

