import express from 'express';
import userRoutes from './users.js';
import productRoutes from './products.js';
import asyncRoutes from './async.js';
import webhookRoutes from './webhooks.js';
import authRoutes from './auth.js';
import blobRoutes from './blob.js';
import employeesRoutes from './employees.js';
import compositeRoutes from './composite.js';
import paginationMockRoutes from './paginationMocks.js';
import MockScenarios from '../utils/mockScenarios.js';
import AuthMiddleware from '../middleware/auth.js';

const router = express.Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/async', asyncRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/blob', blobRoutes);
router.use('/form-data', blobRoutes);
router.use('/employees', employeesRoutes);
router.use('/composite', compositeRoutes);
router.use('/pagination-mocks', paginationMockRoutes);

// Testing utilities endpoints
router.get('/scenarios', (req, res) => {
  res.json({
    availableScenarios: MockScenarios.getAllScenarios(),
    authScenarios: [
      'token_expired',
      'invalid_token',
      'missing_token',
      'token_revoked'
    ],
    usage: {
      queryParameter: '?scenario=server_error',
      description: 'Add scenario parameter to any endpoint to simulate different responses',
      delayParameter: '?delay=1000',
      delayDescription: 'Add delay parameter to simulate network latency (max 30000ms)'
    },
    examples: [
      'GET /api/v1/users?scenario=server_error',
      'GET /api/v1/users/1?scenario=not_found&delay=2000',
      'POST /api/v1/auth/login?scenario=validation_error'
    ]
  });
});

// Protected echo endpoint for testing Bearer token
router.all('/echo/protected', AuthMiddleware.authenticate, (req, res) => {
  res.json({
    message: 'Protected echo endpoint',
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    query: req.query,
    params: req.params,
    body: req.body,
    user: req.user,
    timestamp: new Date().toISOString(),
    performance: {
      authTime: req.authTime ? `${req.authTime.toFixed(2)}ms` : 'N/A'
    }
  });
});

// Public echo endpoint
router.all('/echo', (req, res) => {
  res.json({
    message: 'Public echo endpoint',
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    query: req.query,
    params: req.params,
    body: req.body,
    timestamp: new Date().toISOString(),
    nodeVersion: process.version
  });
});

// Batch create echo endpoint
router.post('/echo/batch', (req, res) => {
  const { body } = req;
  
  // Validate that body is an array
  if (!Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be an array',
      received: typeof body,
      timestamp: new Date().toISOString()
    });
  }

  // Create response array with echoed data and additional metadata
  const responseArray = body.map((item, index) => ({
    id: `batch_${Date.now()}_${index}`,
    originalData: item,
    index: index,
    processedAt: new Date().toISOString(),
    status: 'created'
  }));

  res.status(201).json({
    success: true,
    message: `Successfully processed ${body.length} items`,
    data: responseArray,
    summary: {
      totalItems: body.length,
      processedAt: new Date().toISOString(),
      batchId: `batch_${Date.now()}`
    }
  });
});

// Root API endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'Express Mock Server API for Testing',
    version: '1.0.0',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      products: '/api/v1/products',
      async: '/api/v1/async',
      webhooks: '/api/v1/webhooks',
      blob: '/api/v1/blob',
      paginationMocks: '/api/v1/pagination-mocks',
      composite: '/api/v1/composite',
      scenarios: '/api/v1/scenarios',
      echo: '/api/v1/echo',
      protectedEcho: '/api/v1/echo/protected',
      batchEcho: '/api/v1/echo/batch'
    },
    authenticationFeatures: [
      'Bearer token authentication',
      'JWT access and refresh tokens',
      'Token validation endpoint',
      'Role-based authorization',
      'Token revocation/logout',
      'Mock authentication scenarios'
    ],
    testingFeatures: [
      'Configurable response delays (?delay=1000)',
      'Error scenario simulation (?scenario=server_error)',
      'Webhook event simulation',
      'Request/response echoing', 
      'Blob storage and retrieval',
      'Bulk data operations',
      'Advanced pagination (page-based, cursor-based, offset-based)',
      'Multi-field sorting and filtering',
      'Pagination caching and performance testing',
      'Dedicated pagination mock APIs with timed 429 recovery',
      'Performance monitoring'
    ],
    quickStart: {
      '1. Login': 'POST /api/v1/auth/login with {"email":"admin@test.com","password":"admin123"}',
      '2. Use Token': 'Add "Authorization: Bearer <token>" header to protected endpoints',
      '3. Test Scenarios': 'Add ?scenario=server_error to any endpoint',
      '4. Webhooks': 'POST data to /api/v1/webhooks/receive',
      '5. Echo Test': 'POST/GET /api/v1/echo to test request/response',
      '6. Blob Storage': 'GET /api/v1/blob/sample-text for sample blobs',
      '7. Timed 429 Pagination': 'GET /api/v1/pagination-mocks/rate-limited?page=1&blockedPage=2&cooldownSeconds=60&key=demo'
    }
  });
});

// Simple redirect API - redirects to existing APIs or provides sample response
router.get('/redirect/:target', (req, res) => {
  const { target } = req.params;
  const { delay, scenario } = req.query;
  
  // Handle delay if specified
  if (delay) {
    const delayMs = Number.parseInt(delay, 10) || 1000;
    setTimeout(() => {
      handleRedirect(target, req, res, scenario);
    }, delayMs);
    return;
  }
  
  handleRedirect(target, req, res, scenario);
});

// Handle the redirect logic
const handleRedirect = (target, req, res, scenario) => {
  // Handle error scenarios
  if (scenario) {
    switch (scenario) {
      case 'server_error':
        return res.status(500).json({
          success: false,
          error: 'Internal server error',
          target: target,
          timestamp: new Date().toISOString()
        });
      case 'not_found':
        return res.status(404).json({
          success: false,
          error: 'Target not found',
          target: target,
          timestamp: new Date().toISOString()
        });
      case 'timeout':
        return res.status(408).json({
          success: false,
          error: 'Request timeout',
          target: target,
          timestamp: new Date().toISOString()
        });
    }
  }
  
  // Redirect to existing APIs with small data or provide sample responses
  switch (target) {
    case 'users':
      // Redirect to users API (small data)
      res.redirect('/api/v1/users?limit=5');
      break;
      
    case 'categories':
      // Redirect to product categories (small data)
      res.redirect('/api/v1/products/categories');
      break;
      
    case 'scenarios':
      // Redirect to scenarios API (small data)
      res.redirect('/api/v1/scenarios');
      break;
      
    case 'echo':
      // Redirect to echo API (small data)
      res.redirect('/api/v1/echo');
      break;
      
    case 'blob-list':
      // Redirect to blob list (small data)
      res.redirect('/api/v1/blob');
      break;
      
    case 'sample':
      // Provide sample response
      res.json({
        success: true,
        message: 'Sample redirect response',
        target: target,
        data: {
          id: 1,
          name: 'Sample Item',
          description: 'This is a sample response from redirect API',
          timestamp: new Date().toISOString(),
          query: req.query,
          params: req.params
        },
        metadata: {
          redirected: true,
          originalUrl: req.originalUrl
        }
      });
      break;
      
    case 'json':
      // Provide JSON sample response
      res.json({
        success: true,
        message: 'JSON sample response',
        target: target,
        items: [
          { id: 1, name: 'Item 1', value: 100 },
          { id: 2, name: 'Item 2', value: 200 },
          { id: 3, name: 'Item 3', value: 300 }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 3
        }
      });
      break;
      
    case 'categories-sample':
      // Provide sample categories response
      res.json({
        success: true,
        message: 'Sample categories response',
        target: target,
        categories: [
          { id: 1, name: 'Electronics', count: 25 },
          { id: 2, name: 'Books', count: 15 },
          { id: 3, name: 'Clothing', count: 30 },
          { id: 4, name: 'Home & Garden', count: 20 },
          { id: 5, name: 'Sports', count: 12 }
        ],
        total: 5
      });
      break;
      
    case 'error':
      // Provide error sample response
      res.status(400).json({
        success: false,
        error: 'Sample error response',
        target: target,
        details: 'This is a sample error from redirect API',
        timestamp: new Date().toISOString()
      });
      break;
      
    default:
      // Default sample response
      res.json({
        success: true,
        message: 'Default redirect response',
        target: target,
        availableTargets: [
          'users', 'categories', 'scenarios', 'echo', 'blob-list',
          'sample', 'json', 'categories-sample', 'error'
        ],
        usage: 'GET /api/v1/redirect/:target?delay=1000&scenario=server_error',
        timestamp: new Date().toISOString()
      });
  }
};

export default router; 