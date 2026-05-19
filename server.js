import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import process from 'process';

// ES Module equivalents for __dirname and __filename
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set timezone to IST BEFORE any other imports or configurations
process.env.TZ = 'Asia/Kolkata';

// Import routes and middleware
import routes from './src/routes/index.js';
import errorHandler from './src/middleware/errorHandler.js';
import delayMiddleware from './src/middleware/delay.js';

// Load environment variables
const envFile = process.env.NODE_ENV ? 
  join(__dirname, `env/${process.env.NODE_ENV}.env`) : 
  join(__dirname, '.env');
dotenv.config({ path: envFile });

const app = express();
const PORT = process.env.PORT || 3000;

// Node.js 22 specific optimizations
process.setMaxListeners(20); // Increase event listener limit if needed

// Configure CORS for testing multiple applications
app.use(cors({
  origin: true, // Allow all origins for testing
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// Security middleware (relaxed for testing)
app.use(helmet({
  contentSecurityPolicy: false, // Disable for testing flexibility
  crossOriginEmbedderPolicy: false
}));

// Custom Morgan format with IST timezone
const istMorganFormat = (tokens, req, res) => {
  const now = new Date();
  const istTime = now.toLocaleString('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  
  return [
    tokens['remote-addr'](req, res),
    '- - [',
    istTime,
    ' +0530] "',
    tokens.method(req, res),
    ' ',
    tokens.url(req, res),
    ' HTTP/',
    tokens['http-version'](req, res),
    '" ',
    tokens.status(req, res),
    ' ',
    tokens.res(req, res, 'content-length'),
    ' "',
    tokens.referrer(req, res),
    '" "',
    tokens['user-agent'](req, res),
    '"'
  ].join('');
};

// Use custom format
app.use(morgan(istMorganFormat));

// Body parsing middleware with generous limits for testing
app.use(bodyParser.json({ 
  limit: '50mb',
  type: ['application/json', 'application/*+json']
}));
app.use(bodyParser.urlencoded({ 
  extended: true, 
  limit: '50mb',
  parameterLimit: 5000
}));

// Text and raw body parsing for testing various content types
app.use(bodyParser.text({ limit: '50mb', type: 'text/*' }));
app.use(bodyParser.raw({ limit: '50mb', type: 'application/octet-stream' }));

// Optional delay middleware for simulating network latency
app.use('/api', delayMiddleware);

// Health check endpoints with Node 22 performance timing
app.get('/health', (req, res) => {
  const startTime = performance.now();
  
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    responseTime: `${(performance.now() - startTime).toFixed(2)}ms`
  };
  
  res.json(healthCheck);
});

app.get('/readyz', (req, res) => {
  res.json({ 
    status: 'READY', 
    message: 'Mock server is ready for testing!',
    nodeVersion: process.version 
  });
});

// Mock server status endpoint
app.get('/mock-status', (req, res) => {
  res.json({
    server: 'Express Mock Server',
    version: '1.0.0',
    nodeVersion: process.version,
    purpose: 'Testing other applications',
    endpoints: {
      health: '/health',
      api: '/api/v1',
      docs: '/docs'
    },
    features: [
      'CORS enabled for all origins',
      'Bearer token authentication',
      'JWT access and refresh tokens',
      'Configurable response delays',
      'Multiple data formats support',
      'Webhook simulation',
      'Error scenarios simulation'
    ]
  });
});

// API Routes
app.use('/api/v1', routes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: '/api/v1'
  });
});

// Start server with Node 22 optimizations
const server = app.listen(PORT, () => {
  console.log(`🚀 Mock Server running on port ${PORT}`);
  console.log(`📖 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`⚡ Node.js version: ${process.version}`);
  console.log(`🎯 Purpose: Testing other applications`);
  console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 Mock status: http://localhost:${PORT}/mock-status`);
  console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/v1/auth`);
});

// Node 22 optimized server settings
server.keepAliveTimeout = 61 * 1000;
server.headersTimeout = 65 * 1000;
server.maxHeadersCount = 2000;
server.timeout = 300000; // 5 minutes for long-running test scenarios

// Graceful shutdown with proper cleanup
const gracefulShutdown = (signal) => {
  console.log(`${signal} received, shutting down mock server gracefully`);
  server.close((err) => {
    if (err) {
      console.error('Error during server shutdown:', err);
      process.exit(1);
    }
    console.log('Mock server closed successfully');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions (Node 22 best practices)
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('UNHANDLED_REJECTION');
});

export default app; 