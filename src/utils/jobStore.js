import { faker } from '@faker-js/faker';

class JobStore {
  constructor() {
    this.jobs = new Map();
    this.jobCounter = 0;
  }

  generateJobId() {
    return `job_${Date.now()}_${++this.jobCounter}`;
  }

  createJob(jobData) {
    const jobId = this.generateJobId();
    const job = {
      id: jobId,
      type: jobData.type || 'generic',
      status: 'pending',
      progress: 0,
      priority: jobData.priority || 'medium',
      duration: jobData.duration || 5, // seconds
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      estimatedCompletion: null,
      result: null,
      error: null,
      retryCount: 0,
      maxRetries: jobData.maxRetries || 3,
      callbackUrl: jobData.callbackUrl || null,
      metadata: jobData.metadata || {},
      parentJobId: jobData.parentJobId || null,
      childJobs: [],
      tags: jobData.tags || []
    };

    this.jobs.set(jobId, job);
    return job;
  }

  getJob(jobId) {
    return this.jobs.get(jobId) || null;
  }

  updateJob(jobId, updates) {
    const job = this.jobs.get(jobId);
    if (!job) return null;

    Object.assign(job, updates);
    this.jobs.set(jobId, job);
    return job;
  }

  deleteJob(jobId) {
    return this.jobs.delete(jobId);
  }

  getAllJobs(filters = {}) {
    let jobs = Array.from(this.jobs.values());

    // Apply filters
    if (filters.status) {
      jobs = jobs.filter(job => job.status === filters.status);
    }

    if (filters.type) {
      jobs = jobs.filter(job => job.type === filters.type);
    }

    if (filters.priority) {
      jobs = jobs.filter(job => job.priority === filters.priority);
    }

    if (filters.parentJobId) {
      jobs = jobs.filter(job => job.parentJobId === filters.parentJobId);
    }

    if (filters.tags && filters.tags.length > 0) {
      jobs = jobs.filter(job => 
        filters.tags.some(tag => job.tags.includes(tag))
      );
    }

    // Sort by creation date (newest first)
    jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return jobs;
  }

  getJobStats() {
    const jobs = Array.from(this.jobs.values());
    const stats = {
      total: jobs.length,
      pending: jobs.filter(j => j.status === 'pending').length,
      processing: jobs.filter(j => j.status === 'processing').length,
      completed: jobs.filter(j => j.status === 'completed').length,
      failed: jobs.filter(j => j.status === 'failed').length,
      cancelled: jobs.filter(j => j.status === 'cancelled').length,
      byType: {},
      byPriority: {
        high: jobs.filter(j => j.priority === 'high').length,
        medium: jobs.filter(j => j.priority === 'medium').length,
        low: jobs.filter(j => j.priority === 'low').length
      },
      averageProcessingTime: 0
    };

    // Calculate stats by type
    jobs.forEach(job => {
      stats.byType[job.type] = (stats.byType[job.type] || 0) + 1;
    });

    // Calculate average processing time for completed jobs
    const completedJobs = jobs.filter(j => j.status === 'completed' && j.startedAt && j.completedAt);
    if (completedJobs.length > 0) {
      const totalTime = completedJobs.reduce((sum, job) => {
        return sum + (new Date(job.completedAt) - new Date(job.startedAt));
      }, 0);
      stats.averageProcessingTime = Math.round(totalTime / completedJobs.length);
    }

    return stats;
  }

  clearJobs(status = null) {
    if (status) {
      const jobsToDelete = [];
      for (const [jobId, job] of this.jobs.entries()) {
        if (job.status === status) {
          jobsToDelete.push(jobId);
        }
      }
      jobsToDelete.forEach(jobId => this.jobs.delete(jobId));
      return jobsToDelete.length;
    } else {
      const count = this.jobs.size;
      this.jobs.clear();
      this.jobCounter = 0;
      return count;
    }
  }

  // Batch operations
  createBatchJobs(jobsData) {
    const batchId = this.generateJobId().replace('job_', 'batch_');
    const jobs = jobsData.map(jobData => {
      const job = this.createJob({
        ...jobData,
        metadata: { ...jobData.metadata, batchId }
      });
      return job;
    });

    return {
      batchId,
      jobs,
      total: jobs.length
    };
  }

  getBatchJobs(batchId) {
    const jobs = Array.from(this.jobs.values()).filter(
      job => job.metadata.batchId === batchId
    );
    
    const status = {
      total: jobs.length,
      pending: jobs.filter(j => j.status === 'pending').length,
      processing: jobs.filter(j => j.status === 'processing').length,
      completed: jobs.filter(j => j.status === 'completed').length,
      failed: jobs.filter(j => j.status === 'failed').length,
      cancelled: jobs.filter(j => j.status === 'cancelled').length
    };

    const overallStatus = status.failed > 0 ? 'failed' :
                         status.cancelled > 0 ? 'cancelled' :
                         status.pending > 0 || status.processing > 0 ? 'processing' :
                         'completed';

    return {
      batchId,
      status: overallStatus,
      jobs,
      summary: status,
      progress: Math.round((status.completed / status.total) * 100)
    };
  }
}

// Singleton instance
const jobStore = new JobStore();

export default jobStore; 