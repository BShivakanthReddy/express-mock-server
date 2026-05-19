import jobStore from '../utils/jobStore.js';
import eventEmitter from './eventEmitter.js';
import { faker } from '@faker-js/faker';

class JobProcessor {
  constructor() {
    this.isProcessing = false;
    this.maxConcurrentJobs = 5;
    this.processingJobs = new Set();
    this.processingInterval = null;
    this.callbacks = new Map(); // For webhook callbacks
  }

  start() {
    if (this.isProcessing) return;
    
    this.isProcessing = true;
    this.processingInterval = setInterval(() => {
      this.processJobs();
    }, 1000); // Check every second
    
    console.log('Job processor started');
  }

  stop() {
    if (!this.isProcessing) return;
    
    this.isProcessing = false;
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
    
    console.log('Job processor stopped');
  }

  processJobs() {
    // Get pending jobs that can be processed
    const pendingJobs = jobStore.getAllJobs({ status: 'pending' });
    const availableSlots = this.maxConcurrentJobs - this.processingJobs.size;
    
    if (availableSlots <= 0 || pendingJobs.length === 0) {
      return;
    }

    // Sort by priority (high > medium > low)
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    pendingJobs.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);

    // Start processing jobs
    const jobsToProcess = pendingJobs.slice(0, availableSlots);
    
    jobsToProcess.forEach(job => {
      this.startJobProcessing(job);
    });
  }

  startJobProcessing(job) {
    if (this.processingJobs.has(job.id)) {
      return;
    }

    this.processingJobs.add(job.id);
    
    // Update job status
    const now = new Date().toISOString();
    const estimatedCompletion = new Date(Date.now() + (job.duration * 1000)).toISOString();
    
    jobStore.updateJob(job.id, {
      status: 'processing',
      startedAt: now,
      estimatedCompletion: estimatedCompletion,
      progress: 0
    });

    // Emit job started event
    eventEmitter.emit('job:started', job);

    // Simulate job processing
    this.simulateJobProcessing(job);
  }

  async simulateJobProcessing(job) {
    const totalDuration = job.duration * 1000; // Convert to milliseconds
    const progressInterval = Math.max(100, totalDuration / 20); // Update progress 20 times
    let currentProgress = 0;

    const progressTimer = setInterval(() => {
      currentProgress += Math.random() * 15; // Random progress increment
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(progressTimer);
        this.completeJob(job);
        return;
      }

      // Update job progress
      jobStore.updateJob(job.id, { progress: Math.round(currentProgress) });
      
      // Emit progress event
      eventEmitter.emit('job:progress', { 
        jobId: job.id, 
        progress: Math.round(currentProgress) 
      });

    }, progressInterval);

    // Handle job completion or failure after duration
    setTimeout(() => {
      if (jobStore.getJob(job.id)?.status === 'processing') {
        clearInterval(progressTimer);
        
        // Simulate success/failure based on scenario
        const shouldFail = this.shouldJobFail(job);
        
        if (shouldFail) {
          this.failJob(job, this.generateJobError(job));
        } else {
          this.completeJob(job);
        }
      }
    }, totalDuration);
  }

  completeJob(job) {
    this.processingJobs.delete(job.id);
    
    const result = this.generateJobResult(job);
    const completedAt = new Date().toISOString();
    
    jobStore.updateJob(job.id, {
      status: 'completed',
      progress: 100,
      completedAt: completedAt,
      result: result
    });

    // Emit job completed event
    eventEmitter.emit('job:completed', { jobId: job.id, result });

    // Trigger callback if specified
    if (job.callbackUrl) {
      this.triggerCallback(job.id, {
        jobId: job.id,
        status: 'completed',
        result: result,
        completedAt: completedAt
      });
    }

    // Process child jobs if any
    this.processChildJobs(job);
  }

  failJob(job, error) {
    this.processingJobs.delete(job.id);
    
    const failedAt = new Date().toISOString();
    const canRetry = job.retryCount < job.maxRetries;
    
    if (canRetry) {
      // Retry the job
      setTimeout(() => {
        jobStore.updateJob(job.id, {
          status: 'pending',
          retryCount: job.retryCount + 1,
          error: null
        });
      }, 2000 * Math.pow(2, job.retryCount)); // Exponential backoff
      
      eventEmitter.emit('job:retry', { jobId: job.id, attempt: job.retryCount + 1 });
    } else {
      // Job failed permanently
      jobStore.updateJob(job.id, {
        status: 'failed',
        completedAt: failedAt,
        error: error
      });

      eventEmitter.emit('job:failed', { jobId: job.id, error });

      // Trigger callback if specified
      if (job.callbackUrl) {
        this.triggerCallback(job.id, {
          jobId: job.id,
          status: 'failed',
          error: error,
          failedAt: failedAt
        });
      }
    }
  }

  cancelJob(jobId) {
    const job = jobStore.getJob(jobId);
    if (!job) return false;

    if (job.status === 'processing') {
      this.processingJobs.delete(jobId);
    }

    jobStore.updateJob(jobId, {
      status: 'cancelled',
      completedAt: new Date().toISOString()
    });

    eventEmitter.emit('job:cancelled', { jobId });
    return true;
  }

  shouldJobFail(job) {
    // Simulate failure based on job type and random chance
    const failureRates = {
      'data_processing': 0.1,
      'file_upload': 0.15,
      'email_sending': 0.05,
      'report_generation': 0.08,
      'data_sync': 0.12,
      'generic': 0.1
    };

    const failureRate = failureRates[job.type] || 0.1;
    return Math.random() < failureRate;
  }

  generateJobResult(job) {
    const results = {
      'data_processing': () => ({
        recordsProcessed: faker.number.int({ min: 100, max: 10000 }),
        processingTime: `${job.duration}s`,
        outputSize: `${faker.number.int({ min: 1, max: 100 })}MB`,
        checksumMD5: faker.string.alphanumeric(32)
      }),
      'file_upload': () => ({
        fileName: faker.system.fileName(),
        fileSize: `${faker.number.int({ min: 1, max: 500 })}MB`,
        uploadUrl: faker.internet.url(),
        fileId: faker.string.uuid()
      }),
      'email_sending': () => ({
        emailsSent: faker.number.int({ min: 10, max: 1000 }),
        successRate: faker.number.float({ min: 0.85, max: 1.0 }),
        bounceRate: faker.number.float({ min: 0.0, max: 0.15 }),
        campaignId: faker.string.uuid()
      }),
      'report_generation': () => ({
        reportId: faker.string.uuid(),
        reportSize: `${faker.number.int({ min: 1, max: 50 })}MB`,
        pageCount: faker.number.int({ min: 5, max: 200 }),
        downloadUrl: faker.internet.url()
      }),
      'data_sync': () => ({
        recordsSynced: faker.number.int({ min: 50, max: 5000 }),
        syncTime: `${job.duration}s`,
        conflicts: faker.number.int({ min: 0, max: 10 }),
        lastSyncTimestamp: new Date().toISOString()
      }),
      'generic': () => ({
        message: 'Job completed successfully',
        processingTime: `${job.duration}s`,
        timestamp: new Date().toISOString()
      })
    };

    const generator = results[job.type] || results['generic'];
    return generator();
  }

  generateJobError(job) {
    const errors = [
      'Network timeout during processing',
      'Invalid data format encountered',
      'External service unavailable',
      'Memory limit exceeded',
      'Authentication failed',
      'Rate limit exceeded',
      'Disk space insufficient',
      'Processing timeout',
      'Data validation failed',
      'Configuration error'
    ];

    return {
      code: `ERR_${job.type.toUpperCase()}_${faker.number.int({ min: 1000, max: 9999 })}`,
      message: faker.helpers.arrayElement(errors),
      timestamp: new Date().toISOString(),
      retryable: Math.random() > 0.3
    };
  }

  processChildJobs(parentJob) {
    if (parentJob.childJobs && parentJob.childJobs.length > 0) {
      parentJob.childJobs.forEach(childJobData => {
        const childJob = jobStore.createJob({
          ...childJobData,
          parentJobId: parentJob.id
        });
        console.log(`Created child job ${childJob.id} for parent ${parentJob.id}`);
      });
    }
  }

  async triggerCallback(jobId, data) {
    const job = jobStore.getJob(jobId);
    if (!job || !job.callbackUrl) return;

    try {
      // Simulate HTTP callback
      console.log(`Triggering callback for job ${jobId} to ${job.callbackUrl}`);
      
      // Store callback attempt
      this.callbacks.set(`${jobId}_${Date.now()}`, {
        jobId,
        url: job.callbackUrl,
        data,
        timestamp: new Date().toISOString(),
        status: 'sent'
      });

      // Emit callback event
      eventEmitter.emit('job:callback', { jobId, url: job.callbackUrl, data });
      
    } catch (error) {
      console.error(`Callback failed for job ${jobId}:`, error);
      
      this.callbacks.set(`${jobId}_${Date.now()}`, {
        jobId,
        url: job.callbackUrl,
        data,
        timestamp: new Date().toISOString(),
        status: 'failed',
        error: error.message
      });
    }
  }

  getCallbackHistory() {
    return Array.from(this.callbacks.values())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  getProcessingStats() {
    return {
      isProcessing: this.isProcessing,
      maxConcurrentJobs: this.maxConcurrentJobs,
      currentlyProcessing: this.processingJobs.size,
      processingJobIds: Array.from(this.processingJobs),
      totalCallbacks: this.callbacks.size
    };
  }
}

// Singleton instance
const jobProcessor = new JobProcessor();

// Auto-start the processor
jobProcessor.start();

export default jobProcessor; 