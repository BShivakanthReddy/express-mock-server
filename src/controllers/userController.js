import { faker } from '@faker-js/faker';
import DataGenerator from '../utils/dataGenerator.js';
import ResponseHelper from '../utils/responseHelper.js';
import MockScenarios from '../utils/mockScenarios.js';
import { performance } from 'perf_hooks';

class UserController {
  static users = DataGenerator.generateUsers(1000); // Generate more data for testing

  static async getAllUsers(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        page = 1, 
        limit = 10, 
        search,
        sortBy = 'id',
        sortOrder = 'asc',
        paginationType = 'page', // page, cursor, offset
        cursor,
        offset,
        useCache = false,
        scenario = 'success',
        totalItems // New parameter to override total items count
      } = req.query;

      // Handle mock scenarios for testing error conditions
      const scenarioResult = MockScenarios.handleScenario(scenario, 'users');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      // Generate dynamic dataset if totalItems is specified
      let filteredUsers;
      if (totalItems && parseInt(totalItems) !== UserController.users.length) {
        const requestedTotal = Math.max(1, Math.min(10000, parseInt(totalItems))); // Cap between 1 and 10000
        filteredUsers = DataGenerator.generateUsers(requestedTotal);
      } else {
        filteredUsers = UserController.users;
      }

      // Apply search filter
      if (search) {
        filteredUsers = filteredUsers.filter(user => 
          user.name.toLowerCase().includes(search.toLowerCase()) ||
          user.email.toLowerCase().includes(search.toLowerCase()) ||
          user.phone.includes(search) ||
          user.address.city.toLowerCase().includes(search.toLowerCase())
        );
      }

      let result;
      
      // Apply different pagination types
      switch (paginationType) {
        case 'cursor':
          result = ResponseHelper.paginateCursor(filteredUsers, cursor, limit, sortBy);
          break;
        case 'offset':
          result = ResponseHelper.paginateOffset(filteredUsers, offset, limit);
          break;
        default:
          if (useCache === 'true') {
            result = ResponseHelper.paginateWithCache(filteredUsers, 'users', page, limit);
          } else {
            result = ResponseHelper.paginateWithSort(filteredUsers, page, limit, sortBy, sortOrder);
          }
      }
      
      // Add pagination links
      if (paginationType === 'page') {
        result.links = ResponseHelper.generatePaginationLinks(
          req, 
          result.pagination.currentPage, 
          result.pagination.totalPages, 
          result.pagination.pageSize
        );
      }
      
      // Add performance metrics (Node 22 feature)
      result.performance = {
        queryTime: `${(performance.now() - startTime).toFixed(2)}ms`,
        nodeVersion: process.version,
        filteredItems: filteredUsers.length,
        totalItems: totalItems ? parseInt(totalItems) : UserController.users.length,
        paginationType: paginationType,
        dynamicDataset: totalItems ? true : false
      };
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  static async getUserById(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      const userId = parseInt(req.params.id);

      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'user', { userId });
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const user = UserController.users.find(u => u.id === userId);
      if (!user) {
        return res.status(404).json(ResponseHelper.notFound('User'));
      }
      
      res.json(ResponseHelper.success(user, 'User retrieved successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async createUser(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'create_user');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const userData = req.body;
      
      // Basic validation
      if (!userData.name || !userData.email) {
        return res.status(400).json(ResponseHelper.validationError([
          { field: 'name', message: 'Name is required' },
          { field: 'email', message: 'Email is required' }
        ]));
      }

      // Check for duplicate email
      const existingUser = UserController.users.find(u => u.email === userData.email);
      if (existingUser) {
        return res.status(409).json({
          error: 'User with this email already exists',
          code: 'DUPLICATE_EMAIL'
        });
      }

      const newUser = {
        id: UserController.users.length + 1,
        name: userData.name,
        email: userData.email,
        phone: userData.phone || faker.phone.number(),
        address: userData.address || {
          street: faker.location.streetAddress(),
          city: faker.location.city(),
          zipCode: faker.location.zipCode(),
          country: faker.location.country()
        },
        avatar: userData.avatar || faker.image.avatar(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: userData.isActive !== undefined ? userData.isActive : true,
        metadata: {
          createdBy: req.user ? req.user.email : 'system',
          nodeVersion: process.version
        }
      };

      UserController.users.push(newUser);
      res.status(201).json(ResponseHelper.created(newUser, 'User created successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async updateUser(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      const userId = parseInt(req.params.id);

      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'update_user', { userId });
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const userIndex = UserController.users.findIndex(u => u.id === userId);
      if (userIndex === -1) {
        return res.status(404).json(ResponseHelper.notFound('User'));
      }

      // Check for duplicate email if email is being updated
      if (req.body.email && req.body.email !== UserController.users[userIndex].email) {
        const existingUser = UserController.users.find(u => u.email === req.body.email);
        if (existingUser) {
          return res.status(409).json({
            error: 'User with this email already exists',
            code: 'DUPLICATE_EMAIL'
          });
        }
      }

      UserController.users[userIndex] = {
        ...UserController.users[userIndex],
        ...req.body,
        id: userId, // Ensure ID doesn't change
        updatedAt: new Date().toISOString(),
        metadata: {
          ...UserController.users[userIndex].metadata,
          updatedBy: req.user ? req.user.email : 'system',
          lastUpdate: new Date().toISOString()
        }
      };

      res.json(ResponseHelper.updated(UserController.users[userIndex], 'User updated successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async deleteUser(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      const userId = parseInt(req.params.id);

      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'delete_user', { userId });
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const userIndex = UserController.users.findIndex(u => u.id === userId);
      if (userIndex === -1) {
        return res.status(404).json(ResponseHelper.notFound('User'));
      }

      const deletedUser = UserController.users[userIndex];
      UserController.users.splice(userIndex, 1);
      
      res.json(ResponseHelper.deleted('User deleted successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Bulk operations for testing
  static async bulkCreateUsers(req, res) {
    try {
      const { count = 10, scenario = 'success' } = req.body;
      
      if (scenario === 'timeout') {
        // Simulate timeout scenario
        await new Promise(resolve => setTimeout(resolve, 30000)); // 30 second timeout
      }

      if (scenario === 'server_error') {
        throw new Error('Simulated server error during bulk creation');
      }

      const newUsers = DataGenerator.generateUsers(count);
      
      // Update IDs to be sequential from current max
      const maxId = Math.max(...UserController.users.map(u => u.id), 0);
      newUsers.forEach((user, index) => {
        user.id = maxId + index + 1;
        user.metadata = {
          ...user.metadata,
          createdBy: req.user ? req.user.email : 'bulk-system',
          bulkOperation: true
        };
      });
      
      UserController.users.push(...newUsers);
      
      res.status(201).json(ResponseHelper.bulk(newUsers, {
        created: newUsers.length,
        totalUsers: UserController.users.length,
        operation: 'bulk_create'
      }));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async searchUsers(req, res) {
    try {
      const { q: query, scenario = 'success' } = req.query;
      
      if (!query) {
        return res.status(400).json({
          error: 'Search query is required',
          code: 'MISSING_QUERY'
        });
      }

      const searchResults = UserController.users.filter(user =>
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase()) ||
        user.phone.includes(query) ||
        user.address.city.toLowerCase().includes(query.toLowerCase())
      );

      res.json(ResponseHelper.search(searchResults, query, searchResults.length));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getUserStats(req, res) {
    try {
      const totalUsers = UserController.users.length;
      const activeUsers = UserController.users.filter(u => u.isActive).length;
      const inactiveUsers = totalUsers - activeUsers;
      
      const stats = {
        total: totalUsers,
        active: activeUsers,
        inactive: inactiveUsers,
        activePercentage: totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(2) : 0,
        lastUpdate: new Date().toISOString(),
        metadata: {
          generatedAt: new Date().toISOString(),
          nodeVersion: process.version
        }
      };

      res.json(ResponseHelper.success(stats, 'User statistics retrieved successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Reset users data (for testing)
  static async resetUsers(req, res) {
    try {
      const { count = 1000 } = req.body;
      
      UserController.users = DataGenerator.generateUsers(count);
      
      res.json({
        message: 'Users data reset successfully',
        count: UserController.users.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default UserController; 