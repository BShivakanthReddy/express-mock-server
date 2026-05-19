import jobStore from '../utils/jobStore.js';
import jobProcessor from '../services/jobProcessor.js';
import eventEmitter from '../services/eventEmitter.js';
import ResponseHelper from '../utils/responseHelper.js';
import MockScenarios from '../utils/mockScenarios.js';
import { faker } from '@faker-js/faker';

class AsyncController {
  // Create a new async job
  static async createJob(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      const scenarioResult = MockScenarios.handleScenario(scenario, 'async_jobs');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const {
        type = 'generic',
        duration = 5,
        priority = 'medium',
        callbackUrl,
        metadata = {},
        tags = []
      } = req.body;

      const job = jobStore.createJob({
        type,
        duration: Math.max(1, Math.min(300, parseInt(duration))),
        priority: ['high', 'medium', 'low'].includes(priority) ? priority : 'medium',
        callbackUrl,
        metadata,
        tags: Array.isArray(tags) ? tags : []
      });

      eventEmitter.emit('job:created', job);

      res.status(201).json({
        success: true,
        message: 'Job created successfully',
        data: {
          jobId: job.id,
          status: job.status,
          type: job.type,
          estimatedDuration: `${job.duration}s`,
          statusUrl: `/api/v1/async/jobs/${job.id}`
        }
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get job status
  static async getJobStatus(req, res) {
    try {
      const { id } = req.params;
      const job = jobStore.getJob(id);
      
      if (!job) {
        return res.status(404).json({
          error: 'Job not found',
          jobId: id
        });
      }

      res.json({
        success: true,
        data: job
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get all jobs with pagination
  static async getAllJobs(req, res) {
    try {
      const { page = 1, limit = 10, status, type } = req.query;
      
      const filters = {};
      if (status) filters.status = status;
      if (type) filters.type = type;

      const allJobs = jobStore.getAllJobs(filters);
      const result = ResponseHelper.paginate(allJobs, page, limit);
      
      res.json(result);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Cancel a job
  static async cancelJob(req, res) {
    try {
      const { id } = req.params;
      const cancelled = jobProcessor.cancelJob(id);
      
      if (cancelled) {
        res.json({
          success: true,
          message: 'Job cancelled successfully',
          jobId: id
        });
      } else {
        res.status(404).json({
          error: 'Job not found or cannot be cancelled',
          jobId: id
        });
      }

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get job statistics
  static async getJobStats(req, res) {
    try {
      const jobStats = jobStore.getJobStats();
      const processingStats = jobProcessor.getProcessingStats();

      res.json({
        success: true,
        data: {
          jobs: jobStats,
          processor: processingStats
        }
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // File upload simulation
  static async simulateFileUpload(req, res) {
    try {
      const {
        filename = faker.system.fileName(),
        fileSize = faker.number.int({ min: 1, max: 500 })
      } = req.body;

      const duration = Math.ceil(fileSize / 10);

      const job = jobStore.createJob({
        type: 'file_upload',
        duration,
        metadata: { filename, fileSize: `${fileSize}MB` },
        tags: ['file', 'upload']
      });

      res.status(201).json({
        success: true,
        message: 'File upload simulation started',
        data: {
          jobId: job.id,
          filename,
          fileSize: `${fileSize}MB`,
          statusUrl: `/api/v1/async/jobs/${job.id}`
        }
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Data export simulation
  static async exportData(req, res) {
    try {
      const {
        dataType = 'users',
        format = 'json',
        duration = faker.number.int({ min: 5, max: 30 })
      } = req.body;

      const job = jobStore.createJob({
        type: 'data_processing',
        duration: Math.max(1, Math.min(300, parseInt(duration))),
        metadata: { operation: 'export', dataType, format },
        tags: ['export', dataType]
      });

      res.status(201).json({
        success: true,
        message: 'Data export started',
        data: {
          jobId: job.id,
          dataType,
          format,
          duration: job.duration,
          statusUrl: `/api/v1/async/jobs/${job.id}`,
          downloadUrl: `/api/v1/async/exports/${job.id}/download`
        }
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Server-sent events stream
  static async streamEvents(req, res) {
    try {
      const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Set SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('Access-Control-Allow-Origin', '*');

      // Add client to event emitter
      eventEmitter.addSSEClient(clientId, res);

      // Handle client disconnect
      req.on('close', () => {
        eventEmitter.removeSSEClient(clientId);
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Trigger custom event
  static async triggerEvent(req, res) {
    try {
      const { event, data } = req.body;
      
      if (!event) {
        return res.status(400).json({
          error: 'Event type is required'
        });
      }

      const result = eventEmitter.triggerCustomEvent(event, data);
      
      res.json({
        success: true,
        message: 'Event triggered successfully',
        data: result
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get event history
  static async getEventHistory(req, res) {
    try {
      const { limit = 50, event } = req.query;
      
      const history = eventEmitter.getEventHistory(parseInt(limit), event);
      
      res.json({
        success: true,
        data: history,
        total: history.length
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Modified downloadExport method - returns JSON instead of file
  static async downloadExport(req, res) {
    try {
      const { jobId } = req.params;
      const job = jobStore.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Export job not found',
          jobId
        });
      }

      if (job.status !== 'completed') {
        return res.status(400).json({
          success: false,
          error: 'Export not ready for download',
          status: job.status,
          jobId
        });
      }

      // Generate sample export data based on dataType
      const exportData = AsyncController.generateExportData(job.metadata.dataType, job.metadata.format);
      
      res.json({
        success: true,
        message: 'Export data retrieved successfully',
        data: {
          jobId: job.id,
          dataType: job.metadata.dataType,
          format: job.metadata.format || 'json',
          exportedAt: job.completedAt,
          totalRecords: exportData.length,
          exportData: exportData
        },
        metadata: {
          filename: `export_${jobId}.${job.metadata.format || 'json'}`,
          size: JSON.stringify(exportData).length,
          jobDuration: job.duration
        }
      });

    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  }

  // Helper function to generate sample export data
  static generateExportData(dataType, format) {
    switch (dataType) {
      case 'users':
        return Array.from({ length: 10 }, (_, i) => ({
          id: i + 1,
          name: faker.person.fullName(),
          email: faker.internet.email(),
          department: faker.commerce.department(),
          salary: faker.number.int({ min: 30000, max: 150000 }),
          hireDate: faker.date.past().toISOString().split('T')[0],
          active: faker.datatype.boolean()
        }));
        
      case 'products':
        return Array.from({ length: 15 }, (_, i) => ({
          id: `P${String(i + 1).padStart(3, '0')}`,
          name: faker.commerce.productName(),
          category: faker.commerce.department(),
          price: parseFloat(faker.commerce.price()),
          inStock: faker.datatype.boolean(),
          rating: parseFloat((Math.random() * 5).toFixed(1)),
          description: faker.commerce.productDescription()
        }));
        
      case 'orders':
        return Array.from({ length: 8 }, (_, i) => ({
          id: `ORD-${String(i + 1).padStart(6, '0')}`,
          customerId: faker.number.int({ min: 1, max: 100 }),
          customerName: faker.person.fullName(),
          total: parseFloat(faker.commerce.price({ min: 50, max: 1000 })),
          status: faker.helpers.arrayElement(['pending', 'processing', 'shipped', 'delivered']),
          orderDate: faker.date.past().toISOString(),
          items: faker.number.int({ min: 1, max: 5 })
        }));
        
      case 'reports':
        return {
          summary: {
            totalUsers: 150,
            totalProducts: 250,
            totalOrders: 75,
            revenue: 125000
          },
          trends: {
            monthlyGrowth: 12.5,
            topCategory: 'Electronics',
            averageOrderValue: 167.50
          },
          generatedAt: new Date().toISOString()
        };
        
      default:
        return Array.from({ length: 5 }, (_, i) => ({
          id: i + 1,
          name: `Item ${i + 1}`,
          value: faker.number.int({ min: 10, max: 1000 }),
          timestamp: faker.date.recent().toISOString()
        }));
    }
  }

  // Get client statistics
  static async getClientStats(req, res) {
    try {
      const stats = eventEmitter.getClientStats();
      
      res.json({
        success: true,
        data: stats
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Retry a failed job
  static async retryJob(req, res) {
    try {
      const { id } = req.params;
      const job = jobStore.getJob(id);
      
      if (!job || job.status !== 'failed') {
        return res.status(400).json({
          error: 'Job cannot be retried',
          jobId: id
        });
      }

      jobStore.updateJob(id, {
        status: 'pending',
        progress: 0,
        error: null
      });

      res.json({
        success: true,
        message: 'Job queued for retry',
        jobId: id
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // File processing simulation
  static async simulateFileProcessing(req, res) {
    try {
      const { fileId = faker.string.uuid(), processingType = 'analysis' } = req.body;
      const duration = faker.number.int({ min: 10, max: 60 });

      const job = jobStore.createJob({
        type: 'data_processing',
        duration,
        metadata: { fileId, processingType },
        tags: ['file', 'processing']
      });

      res.status(201).json({
        success: true,
        message: 'File processing started',
        data: { jobId: job.id, fileId, processingType }
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Data import simulation
  static async importData(req, res) {
    try {
      const { 
        dataType = 'users', 
        source = 'upload',
        duration = faker.number.int({ min: 10, max: 45 })
      } = req.body;

      const job = jobStore.createJob({
        type: 'data_processing',
        duration: Math.max(1, Math.min(300, parseInt(duration))),
        metadata: { operation: 'import', dataType, source },
        tags: ['import', dataType]
      });

      res.status(201).json({
        success: true,
        message: 'Data import started',
        data: { 
          jobId: job.id, 
          dataType, 
          source,
          duration: job.duration,
          statusUrl: `/api/v1/async/jobs/${job.id}`,
          downloadUrl: `/api/v1/async/imports/${job.id}/download`
        }
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Download import results
  static async downloadImport(req, res) {
    try {
      const { jobId } = req.params;
      const job = jobStore.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Import job not found',
          jobId
        });
      }

      if (job.status !== 'completed') {
        return res.status(400).json({
          success: false,
          error: 'Import not ready for download',
          status: job.status,
          jobId
        });
      }

      // Echo the original request payload that was stored in metadata
      const originalRequest = {
        dataType: job.metadata.dataType,
        source: job.metadata.source,
        duration: job.duration
      };

      // Generate sample import results based on the original request
      const importResults = AsyncController.generateImportResults(job.metadata.dataType, job.metadata.source);
      
      res.json({
        success: true,
        message: 'Import results retrieved successfully',
        data: {
          jobId: job.id,
          originalRequest: originalRequest,
          importResults: importResults,
          importedAt: job.completedAt,
          totalRecords: importResults.recordsProcessed,
          processingTime: job.duration
        },
        metadata: {
          filename: `import_${jobId}.json`,
          size: JSON.stringify(importResults).length,
          jobDuration: job.duration
        }
      });

    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  }

  // Helper function to generate sample import results
  static generateImportResults(dataType, source) {
    const baseResults = {
      recordsProcessed: faker.number.int({ min: 100, max: 10000 }),
      recordsSkipped: faker.number.int({ min: 0, max: 50 }),
      recordsFailed: faker.number.int({ min: 0, max: 10 }),
      validationErrors: faker.number.int({ min: 0, max: 5 }),
      duplicatesFound: faker.number.int({ min: 0, max: 20 }),
      source: source,
      importTimestamp: new Date().toISOString()
    };

    switch (dataType) {
      case 'users':
        return {
          ...baseResults,
          importType: 'user_data',
          fieldsMapped: ['id', 'name', 'email', 'department', 'salary', 'hireDate', 'active'],
          dataQuality: {
            completeness: faker.number.float({ min: 0.85, max: 1.0 }),
            accuracy: faker.number.float({ min: 0.90, max: 1.0 }),
            consistency: faker.number.float({ min: 0.88, max: 1.0 })
          },
          sampleRecords: Array.from({ length: 3 }, (_, i) => ({
            id: i + 1,
            name: faker.person.fullName(),
            email: faker.internet.email(),
            department: faker.commerce.department(),
            salary: faker.number.int({ min: 30000, max: 150000 }),
            hireDate: faker.date.past().toISOString().split('T')[0],
            active: faker.datatype.boolean()
          }))
        };
        
      case 'products':
        return {
          ...baseResults,
          importType: 'product_catalog',
          fieldsMapped: ['id', 'name', 'category', 'price', 'inStock', 'rating', 'description'],
          dataQuality: {
            completeness: faker.number.float({ min: 0.90, max: 1.0 }),
            accuracy: faker.number.float({ min: 0.92, max: 1.0 }),
            consistency: faker.number.float({ min: 0.89, max: 1.0 })
          },
          sampleRecords: Array.from({ length: 3 }, (_, i) => ({
            id: `P${String(i + 1).padStart(3, '0')}`,
            name: faker.commerce.productName(),
            category: faker.commerce.department(),
            price: parseFloat(faker.commerce.price()),
            inStock: faker.datatype.boolean(),
            rating: parseFloat((Math.random() * 5).toFixed(1)),
            description: faker.commerce.productDescription()
          }))
        };
        
      case 'orders':
        return {
          ...baseResults,
          importType: 'order_data',
          fieldsMapped: ['id', 'customerId', 'customerName', 'total', 'status', 'orderDate', 'items'],
          dataQuality: {
            completeness: faker.number.float({ min: 0.87, max: 1.0 }),
            accuracy: faker.number.float({ min: 0.89, max: 1.0 }),
            consistency: faker.number.float({ min: 0.85, max: 1.0 })
          },
          sampleRecords: Array.from({ length: 3 }, (_, i) => ({
            id: `ORD-${String(i + 1).padStart(6, '0')}`,
            customerId: faker.number.int({ min: 1, max: 100 }),
            customerName: faker.person.fullName(),
            total: parseFloat(faker.commerce.price({ min: 50, max: 1000 })),
            status: faker.helpers.arrayElement(['pending', 'processing', 'shipped', 'delivered']),
            orderDate: faker.date.past().toISOString(),
            items: faker.number.int({ min: 1, max: 5 })
          }))
        };
        
      default:
        return {
          ...baseResults,
          importType: 'generic_data',
          fieldsMapped: ['id', 'name', 'value', 'timestamp'],
          dataQuality: {
            completeness: faker.number.float({ min: 0.80, max: 1.0 }),
            accuracy: faker.number.float({ min: 0.85, max: 1.0 }),
            consistency: faker.number.float({ min: 0.82, max: 1.0 })
          },
          sampleRecords: Array.from({ length: 3 }, (_, i) => ({
            id: i + 1,
            name: `Item ${i + 1}`,
            value: faker.number.int({ min: 10, max: 1000 }),
            timestamp: faker.date.recent().toISOString()
          }))
        };
    }
  }

  // Create batch jobs
  static async createBatchJobs(req, res) {
    try {
      const { jobs = [] } = req.body;
      const batch = jobStore.createBatchJobs(jobs);

      res.status(201).json({
        success: true,
        message: 'Batch jobs created',
        data: batch
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get batch status
  static async getBatchStatus(req, res) {
    try {
      const { batchId } = req.params;
      const batch = jobStore.getBatchJobs(batchId);

      res.json({
        success: true,
        data: batch
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Poll job status
  static async pollJobStatus(req, res) {
    try {
      const { id } = req.params;
      const job = jobStore.getJob(id);
      
      res.json({
        success: true,
        data: job,
        polling: true,
        nextPoll: Date.now() + 5000
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Subscribe to polling
  static async subscribeToPolling(req, res) {
    try {
      const { jobIds = [] } = req.body;
      
      res.json({
        success: true,
        message: 'Subscribed to polling',
        jobIds,
        pollInterval: 5000
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Register callback
  static async registerCallback(req, res) {
    try {
      const { url, events = [] } = req.body;
      
      res.json({
        success: true,
        message: 'Callback registered',
        callbackId: faker.string.uuid(),
        url,
        events
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Trigger callback
  static async triggerCallback(req, res) {
    try {
      const { callbackId, data } = req.body;
      
      res.json({
        success: true,
        message: 'Callback triggered',
        callbackId,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get callback history
  static async getCallbackHistory(req, res) {
    try {
      const history = jobProcessor.getCallbackHistory();
      
      res.json({
        success: true,
        data: history
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Clear jobs
  static async clearJobs(req, res) {
    try {
      const { status } = req.query;
      const clearedCount = jobStore.clearJobs(status);

      res.json({
        success: true,
        message: 'Jobs cleared',
        clearedCount,
        status: status || 'all'
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get processor stats
  static async getProcessorStats(req, res) {
    try {
      const stats = jobProcessor.getProcessingStats();
      
      res.json({
        success: true,
        data: stats
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Control processor
  static async controlProcessor(req, res) {
    try {
      const { action } = req.body; // start, stop, restart
      
      switch (action) {
        case 'start':
          jobProcessor.start();
          break;
        case 'stop':
          jobProcessor.stop();
          break;
        case 'restart':
          jobProcessor.stop();
          setTimeout(() => jobProcessor.start(), 1000);
          break;
        default:
          return res.status(400).json({ error: 'Invalid action' });
      }

      res.json({
        success: true,
        message: `Processor ${action} command executed`
      });

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default AsyncController; 