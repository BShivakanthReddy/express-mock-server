import jwt from 'jsonwebtoken';
import { faker } from '@faker-js/faker';
import MockScenarios from '../utils/mockScenarios.js';

class AuthController {
  // In-memory token storage (for demo purposes)
  static refreshTokens = new Set();
  static revokedTokens = new Set();

  // Mock user database
  static users = [
    { id: 1, email: 'admin@test.com', password: 'admin123', role: 'admin' },
    { id: 2, email: 'user@test.com', password: 'user123', role: 'user' },
    { id: 3, email: 'test@example.com', password: 'test123', role: 'user' }
  ];

  static generateTokens(user) {
    const accessTokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      type: 'access',
      issuedAt: new Date().toISOString()
    };

    const refreshTokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      type: 'refresh',
      tokenId: faker.string.uuid(),
      issuedAt: new Date().toISOString()
    };

    // Generate tokens WITHOUT expiry (remove expiresIn option)
    const accessToken = jwt.sign(
      accessTokenPayload,
      process.env.JWT_SECRET || 'mock_access_secret'
      // No expiresIn option = no expiry
    );

    const refreshToken = jwt.sign(
      refreshTokenPayload,
      process.env.JWT_REFRESH_SECRET || 'mock_refresh_secret'
      // No expiresIn option = no expiry
    );

    // Store refresh token
    AuthController.refreshTokens.add(refreshToken);

    return { accessToken, refreshToken };
  }

  // Login endpoint
  static async login(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'login');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: 'Email and password are required',
          code: 'MISSING_CREDENTIALS'
        });
      }

      // Find user
      const user = AuthController.users.find(u => u.email === email);
      if (!user || user.password !== password) {
        return res.status(401).json({
          error: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS'
        });
      }

      // Generate tokens
      const { accessToken, refreshToken } = AuthController.generateTokens(user);

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        tokens: {
          accessToken,
          refreshToken,
          tokenType: 'Bearer',
          expiresIn: 'never',
          note: 'Tokens have no expiry date'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Refresh token endpoint
  static async refreshToken(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'refresh_token');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: 'Refresh token is required',
          code: 'MISSING_REFRESH_TOKEN'
        });
      }

      // Handle simple default refresh token (with fallback)
      const defaultRefreshToken = process.env.DEFAULT_REFRESH_TOKEN || 'valid_refresh_token';
      console.log('Refresh token check:', {
        provided: refreshToken,
        expected: defaultRefreshToken,
        envValue: process.env.DEFAULT_REFRESH_TOKEN,
        matches: refreshToken === defaultRefreshToken
      });
      
      if (refreshToken === defaultRefreshToken) {
        const { accessToken } = AuthController.generateTokens({
          id: 1, email: 'admin@test.com', role: 'admin'
        });

        return res.json({
          message: 'Token refreshed successfully (default token)',
          tokens: {
            accessToken,
            refreshToken: refreshToken,
            tokenType: 'Bearer',
            expiresIn: 'never',
            note: 'Same refresh token reused - no new refresh token generated'
          },
          timestamp: new Date().toISOString()
        });
      }

      // Check if refresh token exists in our store
      if (!AuthController.refreshTokens.has(refreshToken)) {
        return res.status(401).json({
          error: 'Invalid refresh token',
          code: 'INVALID_REFRESH_TOKEN'
        });
      }

      try {
        // Verify refresh token
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET || 'mock_refresh_secret'
        );

        if (decoded.type !== 'refresh') {
          return res.status(401).json({
            error: 'Invalid token type',
            code: 'INVALID_TOKEN_TYPE'
          });
        }

        // Find user
        const user = AuthController.users.find(u => u.id === decoded.userId);
        if (!user) {
          return res.status(401).json({
            error: 'User not found',
            code: 'USER_NOT_FOUND'
          });
        }

        // Generate new access token only (keep same refresh token)
        const { accessToken } = AuthController.generateTokens(user);

        res.json({
          message: 'Token refreshed successfully',
          tokens: {
            accessToken,
            refreshToken: refreshToken,
            tokenType: 'Bearer',
            expiresIn: 'never',
            note: 'Same refresh token reused - only access token was refreshed'
          },
          timestamp: new Date().toISOString()
        });
      } catch (jwtError) {
        // Remove invalid refresh token only if JWT verification fails
        AuthController.refreshTokens.delete(refreshToken);
        
        return res.status(401).json({
          error: 'Invalid or expired refresh token',
          code: 'TOKEN_EXPIRED'
        });
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Logout endpoint
  static async logout(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'logout');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const authHeader = req.headers['authorization'];
      const accessToken = authHeader && authHeader.split(' ')[1];
      const { refreshToken } = req.body;

      // Revoke access token
      if (accessToken) {
        AuthController.revokedTokens.add(accessToken);
      }

      // Remove refresh token
      if (refreshToken) {
        AuthController.refreshTokens.delete(refreshToken);
      }

      res.json({
        message: 'Logout successful',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Validate token endpoint (for testing token validation)
  static async validateToken(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'validate_token');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      // If we reach here, the token is valid (middleware handled validation)
      res.json({
        valid: true,
        user: req.user,
        tokenInfo: {
          type: req.user.type,
          issuedAt: req.user.issuedAt || 'Not available',
          expiresAt: 'Never (no expiry)',
          hasExpiration: false
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get current user info (protected endpoint)
  static async getProfile(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'get_profile');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const user = AuthController.users.find(u => u.id === req.user.userId);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }

      res.json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        tokenInfo: {
          issuedAt: new Date(req.user.iat * 1000).toISOString(),
          expiresAt: new Date(req.user.exp * 1000).toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Admin endpoint to view all active tokens (for testing)
  static async getActiveTokens(req, res) {
    try {
      res.json({
        activeRefreshTokens: AuthController.refreshTokens.size,
        revokedAccessTokens: AuthController.revokedTokens.size,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Clear all tokens (for testing reset)
  static async clearAllTokens(req, res) {
    try {
      AuthController.refreshTokens.clear();
      AuthController.revokedTokens.clear();
      
      res.json({
        message: 'All tokens cleared successfully',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get default tokens for testing (no login required)
  static async getDefaultTokens(req, res) {
    try {      
      res.json({
        message: 'Default simple tokens for testing (no login required)',
        tokens: {
          admin: {
            accessToken: process.env.DEFAULT_ADMIN_ACCESS_TOKEN || 'valid_admin_token',
            refreshToken: process.env.DEFAULT_REFRESH_TOKEN || 'valid_refresh_token',
            user: { id: 1, email: 'admin@test.com', role: 'admin' }
          },
          user: {
            accessToken: process.env.DEFAULT_USER_ACCESS_TOKEN || 'valid_user_token',
            refreshToken: process.env.DEFAULT_REFRESH_TOKEN || 'valid_refresh_token',
            user: { id: 2, email: 'user@test.com', role: 'user' }
          },
          generic: {
            accessToken: process.env.DEFAULT_ACCESS_TOKEN || 'valid_access_token',
            refreshToken: process.env.DEFAULT_REFRESH_TOKEN || 'valid_refresh_token',
            user: { id: 1, email: 'admin@test.com', role: 'admin' }
          }
        },
        usage: {
          examples: [
            'curl -H "Authorization: Bearer valid_admin_token" http://localhost:3000/api/v1/auth/profile',
            'curl -H "Authorization: Bearer valid_user_token" http://localhost:3000/api/v1/users',
            'curl -H "Authorization: Bearer valid_access_token" http://localhost:3000/api/v1/auth/validate'
          ],
          refreshExample: {
            url: 'POST /api/v1/auth/refresh',
            payload: { refreshToken: 'valid_refresh_token' }
          }
        },
        note: 'These simple tokens never expire and work immediately - perfect for testing!',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default AuthController; 