import { faker } from '@faker-js/faker';
import ResponseHelper from '../utils/responseHelper.js';
import MockScenarios from '../utils/mockScenarios.js';

class ProductController {
  static products = Array.from({ length: 100 }, (_, index) => ({
    id: index + 1,
    name: faker.commerce.productName(),
    description: faker.commerce.productDescription(),
    price: parseFloat(faker.commerce.price()),
    category: faker.commerce.department(),
    brand: faker.company.name(),
    inStock: faker.datatype.boolean(),
    rating: parseFloat((Math.random() * 5).toFixed(1)),
    reviews: faker.number.int({ min: 0, max: 1000 }),
    sku: faker.commerce.isbn(),
    tags: Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, () => faker.commerce.productAdjective()),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    imageUrl: faker.image.url()
  }));

  // Standard page-based pagination
  static async getAllProducts(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        page = 1, 
        limit = 10, 
        search,
        category,
        minPrice,
        maxPrice,
        inStock,
        sortBy = 'id',
        sortOrder = 'asc',
        scenario = 'success',
        totalItems // New parameter to override total items count
      } = req.query;

      const scenarioResult = MockScenarios.handleScenario(scenario, 'products');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      // Generate dynamic dataset if totalItems is specified
      let filteredProducts;
      if (totalItems && parseInt(totalItems) !== ProductController.products.length) {
        const requestedTotal = Math.max(1, Math.min(10000, parseInt(totalItems))); // Cap between 1 and 10000
        const { faker } = await import('@faker-js/faker');
        filteredProducts = Array.from({ length: requestedTotal }, (_, index) => ({
          id: index + 1,
          name: faker.commerce.productName(),
          description: faker.commerce.productDescription(),
          price: parseFloat(faker.commerce.price()),
          category: faker.commerce.department(),
          brand: faker.company.name(),
          inStock: faker.datatype.boolean(),
          rating: parseFloat((Math.random() * 5).toFixed(1)),
          reviews: faker.number.int({ min: 0, max: 1000 }),
          sku: faker.commerce.isbn(),
          tags: Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, () => faker.commerce.productAdjective()),
          createdAt: faker.date.past(),
          updatedAt: faker.date.recent(),
          imageUrl: faker.image.url()
        }));
      } else {
        filteredProducts = ProductController.products;
      }

      // Apply filters
      if (search) {
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(search.toLowerCase()) ||
          product.description.toLowerCase().includes(search.toLowerCase()) ||
          product.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
        );
      }

      if (category) {
        filteredProducts = filteredProducts.filter(product => 
          product.category.toLowerCase() === category.toLowerCase()
        );
      }

      if (minPrice) {
        filteredProducts = filteredProducts.filter(product => product.price >= parseFloat(minPrice));
      }

      if (maxPrice) {
        filteredProducts = filteredProducts.filter(product => product.price <= parseFloat(maxPrice));
      }

      if (inStock !== undefined) {
        filteredProducts = filteredProducts.filter(product => 
          product.inStock === (inStock === 'true')
        );
      }

      const result = ResponseHelper.paginateWithSort(filteredProducts, page, limit, sortBy, sortOrder);
      
      // Add pagination links
      result.links = ResponseHelper.generatePaginationLinks(
        req, 
        result.pagination.currentPage, 
        result.pagination.totalPages, 
        result.pagination.pageSize
      );
      
      result.performance = {
        queryTime: `${(performance.now() - startTime).toFixed(2)}ms`,
        nodeVersion: process.version,
        filteredItems: filteredProducts.length,
        totalItems: totalItems ? parseInt(totalItems) : ProductController.products.length,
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

  // Cursor-based pagination
  static async getProductsCursor(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        cursor,
        limit = 10,
        sortField = 'id',
        search,
        scenario = 'success' 
      } = req.query;

      const scenarioResult = MockScenarios.handleScenario(scenario, 'products');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      let filteredProducts = ProductController.products;

      if (search) {
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(search.toLowerCase())
        );
      }

      const result = ResponseHelper.paginateCursor(filteredProducts, cursor, limit, sortField);
      
      result.performance = {
        queryTime: `${(performance.now() - startTime).toFixed(2)}ms`,
        nodeVersion: process.version,
        filteredItems: filteredProducts.length
      };
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  // Offset-based pagination
  static async getProductsOffset(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        offset = 0,
        limit = 10,
        search,
        scenario = 'success' 
      } = req.query;

      const scenarioResult = MockScenarios.handleScenario(scenario, 'products');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      let filteredProducts = ProductController.products;

      if (search) {
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(search.toLowerCase())
        );
      }

      const result = ResponseHelper.paginateOffset(filteredProducts, offset, limit);
      
      result.performance = {
        queryTime: `${(performance.now() - startTime).toFixed(2)}ms`,
        nodeVersion: process.version,
        filteredItems: filteredProducts.length
      };
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  // Multi-field sorting with pagination
  static async getProductsMultiSort(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        page = 1,
        limit = 10,
        sortFields = '[]', // JSON string of sort fields
        scenario = 'success' 
      } = req.query;

      const scenarioResult = MockScenarios.handleScenario(scenario, 'products');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      let parsedSortFields = [];
      try {
        parsedSortFields = JSON.parse(sortFields);
      } catch (e) {
        parsedSortFields = [{ field: 'price', order: 'desc' }, { field: 'rating', order: 'desc' }];
      }

      const result = ResponseHelper.paginateWithMultiSort(
        ProductController.products, 
        page, 
        limit, 
        parsedSortFields
      );
      
      result.performance = {
        queryTime: `${(performance.now() - startTime).toFixed(2)}ms`,
        nodeVersion: process.version,
        sortFields: parsedSortFields
      };
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  // Cached pagination
  static async getProductsCached(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        page = 1,
        limit = 10,
        ttl = 300000, // 5 minutes
        scenario = 'success' 
      } = req.query;

      const scenarioResult = MockScenarios.handleScenario(scenario, 'products');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const result = ResponseHelper.paginateWithCache(
        ProductController.products, 
        'products', 
        page, 
        limit,
        parseInt(ttl)
      );
      
      result.performance = {
        queryTime: `${(performance.now() - startTime).toFixed(2)}ms`,
        nodeVersion: process.version,
        cached: result.fromCache || false
      };
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  // Get available categories for filtering
  static async getCategories(req, res) {
    try {
      const categories = [...new Set(ProductController.products.map(p => p.category))];
      res.json({
        success: true,
        data: categories,
        count: categories.length
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  // Pagination performance test
  static async getPaginationPerformance(req, res) {
    const startTime = performance.now();
    
    try {
      const { 
        type = 'page', // page, cursor, offset
        iterations = 5,
        scenario = 'success' 
      } = req.query;

      const scenarioResult = MockScenarios.handleScenario(scenario, 'performance');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const results = [];
      const testData = ProductController.products;
      
      for (let i = 0; i < parseInt(iterations); i++) {
        const iterationStart = performance.now();
        
        let result;
        switch (type) {
          case 'cursor':
            result = ResponseHelper.paginateCursor(testData, null, 10, 'id');
            break;
          case 'offset':
            result = ResponseHelper.paginateOffset(testData, 0, 10);
            break;
          default:
            result = ResponseHelper.paginate(testData, 1, 10);
        }
        
        results.push({
          iteration: i + 1,
          time: `${(performance.now() - iterationStart).toFixed(2)}ms`,
          dataSize: result.data.length
        });
      }
      
      res.json({
        success: true,
        message: 'Pagination performance test completed',
        data: {
          paginationType: type,
          iterations: parseInt(iterations),
          results: results,
          averageTime: `${(results.reduce((acc, r) => acc + parseFloat(r.time), 0) / results.length).toFixed(2)}ms`,
          totalTime: `${(performance.now() - startTime).toFixed(2)}ms`,
          nodeVersion: process.version
        }
      });
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  static async getProduct(req, res) {
    try {
      const { id } = req.params;
      const product = ProductController.products.find(p => p.id === parseInt(id));
      
      if (!product) {
        return res.status(404).json({
          error: 'Product not found',
          code: 'PRODUCT_NOT_FOUND'
        });
      }
      
      res.json(ResponseHelper.success(product, 'Product retrieved successfully'));
    } catch (error) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }
}

export default ProductController; 