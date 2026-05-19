import express from 'express';
import WebhookController from '../controllers/webhookController.js';
import AuthMiddleware from '../middleware/auth.js';

const router = express.Router();

// Webhook receiver endpoints (public for testing)
router.post('/receive', WebhookController.receiveWebhook);
router.put('/receive', WebhookController.receiveWebhook);
router.patch('/receive', WebhookController.receiveWebhook);

// Test webhook with custom response
router.all('/test', WebhookController.testWebhook);

// Webhook management endpoints (protected)
router.get('/events', AuthMiddleware.authenticate, WebhookController.getWebhookEvents);
router.delete('/events', AuthMiddleware.authenticate, WebhookController.clearWebhookEvents);
router.get('/stats', AuthMiddleware.authenticate, WebhookController.getWebhookStats);

// Simulate sending webhooks
router.post('/send', AuthMiddleware.authenticate, WebhookController.sendWebhook);

export default router; 