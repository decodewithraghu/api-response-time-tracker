/**
 * Usage Guide for API Response Time Tracker Module
 * This file demonstrates various ways to integrate and use the module in your services
 */

// ============================================
// EXAMPLE 1: Basic Integration
// ============================================

const express = require('express');
const { ResponseTimeTracker, ServiceTimingTracker } = require('api-response-time-tracker');

const app = express();

// Initialize tracker
const tracker = new ResponseTimeTracker();
app.use(tracker.middleware());

app.get('/api/data', async (req, res) => {
  // Track a service call
  const data = await ServiceTimingTracker.track(
    req,
    'databaseService',
    () => fetchDataFromDatabase()
  );
  
  res.json(data);
});

// ============================================
// EXAMPLE 2: Using Factory Pattern
// ============================================

const TimingFactory = require('api-response-time-tracker/patterns/TimingFactory');

// Get production-ready tracker
const prodTracker = TimingFactory.createTracker('production', {
  performanceThreshold: 1000
});

app.use(prodTracker.middleware());

// ============================================
// EXAMPLE 3: Custom Logging Strategy
// ============================================

const { 
  JSONLoggingStrategy, 
  LoggingContext 
} = require('api-response-time-tracker/patterns/LoggingStrategy');

// Use JSON logging for structured logs
const logger = new LoggingContext(new JSONLoggingStrategy());

const customTracker = new ResponseTimeTracker({
  logger: logger,
  headerName: 'X-Custom-Response-Time'
});

app.use(customTracker.middleware());

// ============================================
// EXAMPLE 4: Performance Monitoring
// ============================================

const PerformanceObserver = require('api-response-time-tracker/patterns/PerformanceObserver');

// Subscribe to performance events
class AlertObserver {
  update(event, data) {
    if (event === 'slow_request') {
      // Send alert to monitoring system
      console.warn(`ALERT: Slow request detected - ${data.path} took ${data.responseTime}ms`);
      // sendToDatadog(data);
      // sendToNewRelic(data);
    }
  }
}

PerformanceObserver.subscribe(new AlertObserver());

// ============================================
// EXAMPLE 5: Real Service Implementation
// ============================================

// UserController.js
class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  async getUserDashboard(req, res) {
    try {
      const { userId } = req.params;

      // Track user service call
      const user = await ServiceTimingTracker.track(
        req,
        'userService.getById',
        () => this.userService.getById(userId)
      );

      // Track parallel calls
      const [orders, preferences] = await ServiceTimingTracker.trackParallel(req, [
        {
          name: 'orderService.getByUser',
          call: () => this.orderService.getByUser(userId)
        },
        {
          name: 'preferenceService.get',
          call: () => this.preferenceService.get(userId)
        }
      ]);

      res.json({
        user,
        orders: orders.value,
        preferences: preferences.value
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

// ============================================
// EXAMPLE 6: Microservice Integration
// ============================================

// In your BFF service
app.get('/api/aggregated/:userId', async (req, res) => {
  const { userId } = req.params;

  // Sequential calls (when one depends on another)
  const user = await ServiceTimingTracker.track(
    req,
    'auth-service',
    () => axios.get(`http://auth-service/users/${userId}`)
  );

  const profileData = await ServiceTimingTracker.track(
    req,
    'profile-service',
    () => axios.get(`http://profile-service/profiles/${user.profileId}`)
  );

  // Parallel calls (independent)
  const results = await ServiceTimingTracker.trackParallel(req, [
    {
      name: 'order-service',
      call: () => axios.get(`http://order-service/orders?userId=${userId}`)
    },
    {
      name: 'payment-service',
      call: () => axios.get(`http://payment-service/payments/${userId}`)
    },
    {
      name: 'notification-service',
      call: () => axios.get(`http://notification-service/notifications/${userId}`)
    }
  ]);

  res.json({
    user: user.data,
    profile: profileData.data,
    orders: results[0].value?.data,
    payments: results[1].value?.data,
    notifications: results[2].value?.data
  });
});

// ============================================
// EXAMPLE 7: Winston Logger Integration
// ============================================

/*
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

const tracker = new ResponseTimeTracker({ logger });
app.use(tracker.middleware());
*/

// ============================================
// EXAMPLE 8: Environment-Based Configuration
// ============================================

const env = process.env.NODE_ENV || 'development';

const config = {
  development: {
    logger: console,
    includeDownstreamTimes: true,
    logLevel: 'info',
    performanceThreshold: 500
  },
  production: {
    logger: productionLogger, // Winston/Pino instance
    includeDownstreamTimes: true,
    logLevel: 'warn',
    performanceThreshold: 1000
  },
  test: {
    logger: { info: () => {}, warn: () => {}, error: () => {} }, // Silent
    includeDownstreamTimes: false,
    logLevel: 'error'
  }
};

const envTracker = new ResponseTimeTracker(config[env]);
app.use(envTracker.middleware());

// ============================================
// EXAMPLE 9: With Error Handling
// ============================================

app.get('/api/complex', async (req, res) => {
  try {
    // Try to fetch from primary service
    let data;
    try {
      data = await ServiceTimingTracker.track(
        req,
        'primary-service',
        () => fetchFromPrimaryService()
      );
    } catch (primaryError) {
      // Fallback to secondary service
      console.warn('Primary service failed, using fallback');
      data = await ServiceTimingTracker.track(
        req,
        'fallback-service',
        () => fetchFromFallbackService()
      );
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// EXAMPLE 10: Metrics Endpoint
// ============================================

// Expose metrics for monitoring
app.get('/metrics', (req, res) => {
  const metrics = PerformanceObserver.getMetrics();
  
  res.json({
    uptime: process.uptime(),
    performance: metrics,
    memory: process.memoryUsage(),
    cpu: process.cpuUsage()
  });
});

// Reset metrics endpoint (admin only)
app.post('/admin/metrics/reset', authenticateAdmin, (req, res) => {
  PerformanceObserver.reset();
  res.json({ message: 'Metrics reset successfully' });
});

// ============================================
// HELPER FUNCTIONS (Mock implementations)
// ============================================

async function fetchDataFromDatabase() {
  return { id: 1, name: 'Sample Data' };
}

async function fetchFromPrimaryService() {
  return { source: 'primary', data: [] };
}

async function fetchFromFallbackService() {
  return { source: 'fallback', data: [] };
}

function authenticateAdmin(req, res, next) {
  // Authentication logic
  next();
}

module.exports = { app };
