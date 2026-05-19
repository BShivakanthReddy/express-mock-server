import { Router } from 'express';
import AsyncController from '../controllers/asyncController.js';
import delayMiddleware from '../middleware/delay.js';
import paginationMiddleware from '../middleware/pagination.js';

const router = Router();

// Apply delay middleware to all async routes
router.use(delayMiddleware);

// Job Management Routes
router.post('/jobs', AsyncController.createJob);
router.get('/jobs', paginationMiddleware(10, 50), AsyncController.getAllJobs);
router.get('/jobs/stats', AsyncController.getJobStats);
router.get('/jobs/:id', AsyncController.getJobStatus);
router.delete('/jobs/:id', AsyncController.cancelJob);
router.post('/jobs/:id/retry', AsyncController.retryJob);

// File Operations
router.post('/files/upload', AsyncController.simulateFileUpload);
router.post('/files/process', AsyncController.simulateFileProcessing);

// Data Export/Import
router.post('/export', AsyncController.exportData);
router.get('/exports/:jobId/download', AsyncController.downloadExport);
router.post('/import', AsyncController.importData);
router.get('/imports/:jobId/download', AsyncController.downloadImport);

// Real-time Events
router.get('/events/stream', AsyncController.streamEvents);
router.post('/events/trigger', AsyncController.triggerEvent);
router.get('/events/history', AsyncController.getEventHistory);
router.get('/events/clients', AsyncController.getClientStats);

// Batch Operations
router.post('/batch/jobs', AsyncController.createBatchJobs);
router.get('/batch/:batchId', AsyncController.getBatchStatus);

// Polling
router.get('/poll/:id', AsyncController.pollJobStatus);
router.post('/poll/subscribe', AsyncController.subscribeToPolling);

// Callbacks
router.post('/callback/register', AsyncController.registerCallback);
router.post('/callback/trigger', AsyncController.triggerCallback);
router.get('/callback/history', AsyncController.getCallbackHistory);

// Utility Routes
router.delete('/jobs', AsyncController.clearJobs);
router.get('/processor/stats', AsyncController.getProcessorStats);
router.post('/processor/control', AsyncController.controlProcessor);

export default router; 