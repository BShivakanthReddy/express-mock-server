import express from 'express';
import AuthController from '../controllers/authController.js';
import AuthMiddleware from '../middleware/auth.js';

const router = express.Router();

// Public authentication routes
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refreshToken);
router.post('/logout', AuthController.logout);

// Default tokens endpoint (no auth required)
router.get('/default-tokens', AuthController.getDefaultTokens);

// Protected routes (require valid Bearer token)
router.get('/validate', AuthMiddleware.authenticate, AuthController.validateToken);
router.get('/profile', AuthMiddleware.authenticate, AuthController.getProfile);

// Admin routes
router.get('/tokens', AuthMiddleware.authenticate, AuthMiddleware.adminOnly, AuthController.getActiveTokens);
router.delete('/tokens', AuthMiddleware.authenticate, AuthMiddleware.adminOnly, AuthController.clearAllTokens);

// Testing utility routes
router.get('/test-scenarios', (req, res) => {
  res.json({
    message: 'Authentication testing scenarios',
    availableScenarios: [
      'success',
      'server_error',
      'unauthorized',
      'token_expired',
      'invalid_token',
      'missing_token',
      'validation_error'
    ],
    testUsers: [
      { email: 'admin@test.com', password: 'admin123', role: 'admin' },
      { email: 'user@test.com', password: 'user123', role: 'user' },
      { email: 'test@example.com', password: 'test123', role: 'user' }
    ],
    usage: {
      login: 'POST /api/v1/auth/login',
      refresh: 'POST /api/v1/auth/refresh',
      validate: 'GET /api/v1/auth/validate (requires Bearer token)',
      profile: 'GET /api/v1/auth/profile (requires Bearer token)',
      examples: {
        loginRequest: {
          email: 'admin@test.com',
          password: 'admin123'
        },
        refreshRequest: {
          refreshToken: '<refresh_token_from_login>'
        },
        bearerHeader: 'Authorization: Bearer <access_token>',
        scenarioUsage: '?scenario=token_expired'
      }
    },
    tokenConfiguration: {
      accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',
      refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d',
      jwtSecret: '*** (hidden for security) ***'
    }
  });
});

export default router; 