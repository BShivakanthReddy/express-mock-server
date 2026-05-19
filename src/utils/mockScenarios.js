class MockScenarios {
  static scenarios = {
    // Success scenarios
    success: { error: false },
    
    // General error scenarios
    server_error: {
      error: true,
      status: 500,
      response: { error: 'Internal server error', code: 'SERVER_ERROR' }
    },
    
    not_found: {
      error: true,
      status: 404,
      response: { error: 'Resource not found', code: 'NOT_FOUND' }
    },
    
    // Authentication specific scenarios
    unauthorized: {
      error: true,
      status: 401,
      response: { error: 'Unauthorized access', code: 'UNAUTHORIZED' }
    },
    
    token_expired: {
      error: true,
      status: 401,
      response: { 
        error: 'Access token expired', 
        code: 'TOKEN_EXPIRED',
        expiredAt: new Date().toISOString()
      }
    },

    invalid_token: {
      error: true,
      status: 401,
      response: { 
        error: 'Invalid access token', 
        code: 'INVALID_TOKEN'
      }
    },

    missing_token: {
      error: true,
      status: 401,
      response: { 
        error: 'Authorization header missing', 
        code: 'MISSING_AUTH_HEADER',
        expected: 'Bearer <token>'
      }
    },

    token_revoked: {
      error: true,
      status: 401,
      response: { 
        error: 'Token has been revoked', 
        code: 'TOKEN_REVOKED'
      }
    },

    forbidden: {
      error: true,
      status: 403,
      response: { error: 'Access forbidden', code: 'FORBIDDEN' }
    },

    insufficient_permissions: {
      error: true,
      status: 403,
      response: { 
        error: 'Insufficient permissions', 
        code: 'INSUFFICIENT_PERMISSIONS',
        required: ['admin'],
        current: 'user'
      }
    },

    validation_error: {
      error: true,
      status: 422,
      response: { 
        error: 'Validation failed', 
        code: 'VALIDATION_ERROR',
        details: [
          { field: 'email', message: 'Invalid email format' },
          { field: 'password', message: 'Password is required' }
        ]
      }
    },

    rate_limit: {
      error: true,
      status: 429,
      response: { 
        error: 'Rate limit exceeded', 
        code: 'RATE_LIMIT',
        retryAfter: 60
      }
    },

    timeout: {
      error: true,
      status: 408,
      response: { error: 'Request timeout', code: 'TIMEOUT' }
    },

    service_unavailable: {
      error: true,
      status: 503,
      response: { error: 'Service temporarily unavailable', code: 'SERVICE_UNAVAILABLE' }
    },

    bad_request: {
      error: true,
      status: 400,
      response: { error: 'Bad request', code: 'BAD_REQUEST' }
    }
  };

  static handleScenario(scenarioName, context = '', params = {}) {
    const scenario = this.scenarios[scenarioName];
    
    if (!scenario) {
      return { error: false };
    }

    // Customize response based on context and parameters
    if (scenario.error && scenario.response) {
      const customResponse = { ...scenario.response };
      
      if (context && params) {
        customResponse.context = context;
        customResponse.params = params;
      }
      
      return {
        error: true,
        status: scenario.status,
        response: customResponse
      };
    }

    return scenario;
  }

  static getAllScenarios() {
    return Object.keys(this.scenarios);
  }

  // Additional scenarios for async operations
  static handleAsyncScenario(scenario) {
    const asyncScenarios = {
      'job_failure': {
        error: true,
        status: 422,
        response: {
          error: 'Job creation failed',
          code: 'JOB_CREATION_ERROR',
          details: 'Invalid job configuration or resource limit reached'
        }
      },
      'slow_processing': {
        error: false,
        modifyDuration: (duration) => Math.max(duration * 3, 30) // Make jobs 3x slower
      },
      'queue_full': {
        error: true,
        status: 503,
        response: {
          error: 'Job queue is full',
          code: 'QUEUE_CAPACITY_EXCEEDED',
          details: 'Maximum number of concurrent jobs reached. Please try again later.'
        }
      },
      'callback_timeout': {
        error: false,
        simulateCallbackFailure: true
      },
      'file_corruption': {
        error: true,
        status: 422,
        response: {
          error: 'File corruption detected',
          code: 'FILE_CORRUPTED',
          details: 'The uploaded file appears to be corrupted or incomplete'
        }
      },
      'export_size_limit': {
        error: true,
        status: 413,
        response: {
          error: 'Export size limit exceeded',
          code: 'EXPORT_TOO_LARGE',
          details: 'The requested export would exceed the maximum allowed size of 100MB'
        }
      },
      'processing_timeout': {
        error: true,
        status: 408,
        response: {
          error: 'Processing timeout',
          code: 'PROCESSING_TIMEOUT',
          details: 'Job processing exceeded maximum allowed time limit'
        }
      }
    };

    return asyncScenarios[scenario] || { error: false };
  }
}

export default MockScenarios; 