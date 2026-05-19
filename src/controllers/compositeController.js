import MockScenarios from '../utils/mockScenarios.js';
import { performance } from 'perf_hooks';

class CompositeController {
  
  /**
   * GET /:id - Check existence based on parameters
   * 
   * URL Parameters to control response:
   * - ?found=true|false - Force found/not found response
   * - ?exists=true|false - Alias for found
   * - ?scenario=success|not_found|server_error - Use mock scenarios
   * - ?delay=1000 - Add custom delay
   * 
   * Examples:
   * GET /api/v1/composite/123?found=true
   * GET /api/v1/composite/user@email.com?exists=false
   * GET /api/v1/composite/456?scenario=not_found
   */
  static async checkExistence(req, res) {
    const startTime = performance.now();
    
    try {
      const { id } = req.params;
      const { 
        found, 
        exists, 
        scenario = 'success',
        responseType = 'detailed' // detailed, simple, minimal
      } = req.query;

      // Handle mock scenarios first
      const scenarioResult = MockScenarios.handleScenario(scenario, 'composite_check', { id });
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      // Determine if resource should be "found"
      let isFound = false;
      
      if (found !== undefined) {
        isFound = found === 'true';
      } else if (exists !== undefined) {
        isFound = exists === 'true';
      } else {
        // Default logic - simulate found based on ID characteristics
        // Even numbers = found, odd numbers = not found
        // Email-like strings = found, others = not found
        if (!isNaN(parseInt(id))) {
          isFound = parseInt(id) % 2 === 0;
        } else if (id.includes('@')) {
          isFound = true;
        } else {
          isFound = id.length > 5;
        }
      }

      const responseTime = `${(performance.now() - startTime).toFixed(2)}ms`;

      if (isFound) {
        // Resource found - return 200 with resource data
        const responseData = {
          found: true,
          id: id,
          message: 'Resource found successfully'
        };

        // Add response details based on responseType
        switch (responseType) {
          case 'minimal':
            return res.json({ found: true, id });
            
          case 'simple':
            return res.json(responseData);
            
          case 'detailed':
          default:
            return res.json({
              success: true,
              ...responseData,
              data: {
                id: id,
                name: `Resource ${id}`,
                type: 'mock_resource',
                status: 'active',
                createdAt: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
                updatedAt: new Date().toISOString(),
                metadata: {
                  source: 'composite_api_check',
                  requestId: `req_${Date.now()}`,
                  version: '1.0'
                }
              },
              checkResult: {
                method: 'GET',
                identifier: id,
                exists: true,
                checkedAt: new Date().toISOString()
              },
              performance: {
                responseTime,
                nodeVersion: process.version
              }
            });
        }
      } else {
        // Resource not found - return 200 with found: false
        const responseData = {
          found: false,
          id: id,
          message: 'Resource not found'
        };

        // Add response details based on responseType
        switch (responseType) {
          case 'minimal':
            return res.json({ found: false, id });
            
          case 'simple':
            return res.json(responseData);
            
          case 'detailed':
          default:
            return res.json({
              success: false,
              ...responseData,
              error: 'Resource not found',
              code: 'RESOURCE_NOT_FOUND',
              details: `Resource with identifier '${id}' does not exist`,
              checkResult: {
                method: 'GET',
                identifier: id,  
                exists: false,
                checkedAt: new Date().toISOString()
              },
              suggestions: [
                'Verify the resource identifier is correct',
                'Check if the resource has been deleted',
                'Try using a different identifier format'
              ],
              performance: {
                responseTime,
                nodeVersion: process.version
              }
            });
        }
      }

    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  /**
   * PUT /:id - Echo update request
   * 
   * Simply echoes back the request data with update metadata
   * Always returns 200 (successful update simulation)
   */
  static async echoUpdate(req, res) {
    const startTime = performance.now();
    
    try {
      const { id } = req.params;
      const { scenario = 'success' } = req.query;

      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'composite_update', { id });
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const responseTime = `${(performance.now() - startTime).toFixed(2)}ms`;

      res.json({
        success: true,
        message: 'Update request echoed successfully',
        operation: 'UPDATE',
        method: 'PUT',
        resource: {
          id: id,
          updatedAt: new Date().toISOString()
        },
        echo: {
          params: req.params,
          query: req.query,
          headers: {
            'content-type': req.headers['content-type'],
            'authorization': req.headers.authorization ? 'Bearer [hidden]' : undefined,
            'user-agent': req.headers['user-agent']
          },
          body: req.body,
          originalUrl: req.originalUrl
        },
        metadata: {
          processedAt: new Date().toISOString(),
          requestId: `update_${Date.now()}`,
          nodeVersion: process.version
        },
        performance: {
          responseTime
        }
      });

    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  /**
   * POST / - Echo create request
   * 
   * Simply echoes back the request data with create metadata
   * Always returns 201 (successful creation simulation)
   */
  static async echoCreate(req, res) {
    const startTime = performance.now();
    
    try {
      const { scenario = 'success' } = req.query;

      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'composite_create');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const newId = `generated_${Date.now()}`;
      const responseTime = `${(performance.now() - startTime).toFixed(2)}ms`;

      res.status(201).json({
        success: true,
        message: 'Create request echoed successfully',
        operation: 'CREATE',
        method: 'POST',
        resource: {
          id: newId,
          createdAt: new Date().toISOString(),
          status: 'created'
        },
        echo: {
          query: req.query,
          headers: {
            'content-type': req.headers['content-type'],
            'authorization': req.headers.authorization ? 'Bearer [hidden]' : undefined,
            'user-agent': req.headers['user-agent']
          },
          body: req.body,
          originalUrl: req.originalUrl
        },
        metadata: {
          processedAt: new Date().toISOString(),
          requestId: `create_${Date.now()}`,
          nodeVersion: process.version
        },
        performance: {
          responseTime
        }
      });

    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }
}

export default CompositeController;
