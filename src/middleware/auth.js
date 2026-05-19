import jwt from 'jsonwebtoken';
import MockScenarios from '../utils/mockScenarios.js';

class AuthMiddleware {
  static revokedTokens = new Set(); // Reference to revoked tokens

  // Bearer token authentication middleware
  static authenticate = (req, res, next) => {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios for authentication
      const scenarioResult = MockScenarios.handleScenario(scenario, 'auth_middleware');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const authHeader = req.headers['authorization'];
      
      if (!authHeader) {
        return res.status(401).json({
          error: 'Authorization header missing',
          code: 'MISSING_AUTH_HEADER',
          expected: 'Bearer <token>'
        });
      }

      const parts = authHeader.split(' ');
      
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({
          error: 'Invalid authorization header format',
          code: 'INVALID_AUTH_FORMAT',
          expected: 'Bearer <token>'
        });
      }

      const token = parts[1];

      // Check if token is revoked
      if (AuthMiddleware.revokedTokens.has(token)) {
        return res.status(401).json({
          error: 'Token has been revoked',
          code: 'TOKEN_REVOKED'
        });
      }

      // Check if it's a simple default token from environment
      const defaultTokens = {
        [process.env.DEFAULT_ACCESS_TOKEN]: {
          userId: 1,
          email: 'admin@test.com',
          role: 'admin',
          type: 'access',
          issuedAt: '2024-01-22T00:00:00.000Z',
          default: true
        },
        [process.env.DEFAULT_ADMIN_ACCESS_TOKEN]: {
          userId: 1,
          email: 'admin@test.com',
          role: 'admin',
          type: 'access',
          issuedAt: '2024-01-22T00:00:00.000Z',
          default: true
        },
        [process.env.DEFAULT_USER_ACCESS_TOKEN]: {
          userId: 2,
          email: 'user@test.com',
          role: 'user',
          type: 'access',
          issuedAt: '2024-01-22T00:00:00.000Z',
          default: true
        }
      };

      if (defaultTokens[token]) {
        req.user = defaultTokens[token];
        return next();
      }

      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'mock_access_secret'
        );

        // Check if it's an access token
        if (decoded.type !== 'access') {
          return res.status(401).json({
            error: 'Invalid token type',
            code: 'INVALID_TOKEN_TYPE',
            expected: 'access token'
          });
        }

        req.user = decoded;
        next();
      } catch (jwtError) {
        if (jwtError.name === 'TokenExpiredError') {
          return res.status(401).json({
            error: 'Access token expired',
            code: 'TOKEN_EXPIRED',
            expiredAt: jwtError.expiredAt
          });
        }

        if (jwtError.name === 'JsonWebTokenError') {
          return res.status(401).json({
            error: 'Invalid access token',
            code: 'INVALID_TOKEN'
          });
        }

        return res.status(401).json({
          error: 'Token verification failed',
          code: 'TOKEN_VERIFICATION_FAILED'
        });
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };

  // Optional authentication (doesn't fail if no token)
  static optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      req.user = null;
      return next();
    }

    // Use the main authenticate logic but don't fail
    AuthMiddleware.authenticate(req, res, (err) => {
      if (err) {
        req.user = null;
      }
      next();
    });
  };

  // Role-based authorization
  static authorize = (roles = []) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          error: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({
          error: 'Insufficient permissions',
          code: 'INSUFFICIENT_PERMISSIONS',
          required: roles,
          current: req.user.role
        });
      }

      next();
    };
  };

  // Admin only authorization
  static adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Admin access required',
        code: 'ADMIN_REQUIRED'
      });
    }
    next();
  };
}

export default AuthMiddleware; 