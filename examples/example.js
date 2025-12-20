/**
 * Example Usage of Response Time Tracker Module
 * Demonstrates how to use the module in a BFF (Backend-For-Frontend) application
 */

const express = require('express');
const { ResponseTimeTracker, ServiceTimingTracker, TimingLogger } = require('../index');

// ============================================
// SETUP
// ============================================

const app = express();
const port = 3000;

// Initialize the response time tracker with custom logger (optional)
const customLogger = {
  info: (message, data) => console.log(`[INFO] ${message}:`, JSON.stringify(data, null, 2)),
  warn: (message, data) => console.warn(`[WARN] ${message}:`, JSON.stringify(data, null, 2)),
  error: (message, data) => console.error(`[ERROR] ${message}:`, JSON.stringify(data, null, 2))
};

const tracker = new ResponseTimeTracker({
  logger: customLogger,
  headerName: 'X-Response-Time',  // Custom header name
  includeDownstreamTimes: true,    // Include service timings in headers
  logLevel: 'info'
});

// Apply middleware to all routes
app.use(tracker.middleware());
app.use(express.json());

// Initialize timing logger
const timingLogger = new TimingLogger(customLogger);

// ============================================
// MOCK DOWNSTREAM SERVICES
// ============================================

// Simulate calling a user service
async function callUserService(userId) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 150));
  return { id: userId, name: 'John Doe', email: 'john@example.com' };
}

// Simulate calling an order service
async function callOrderService(userId) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 200));
  return [
    { orderId: '001', amount: 99.99, status: 'delivered' },
    { orderId: '002', amount: 149.99, status: 'pending' }
  ];
}

// Simulate calling a product service
async function callProductService(productIds) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  return productIds.map(id => ({ productId: id, name: `Product ${id}`, price: 29.99 }));
}

// Simulate calling a payment service
async function callPaymentService(userId) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 250));
  return { userId, cards: [{ last4: '1234', type: 'visa' }] };
}

// ============================================
// ROUTES
// ============================================

// Example 1: Simple route with single service call
app.get('/api/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Track the user service call
    const user = await ServiceTimingTracker.track(
      req,
      'userService',
      () => callUserService(userId)
    );

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Example 2: Route with multiple sequential service calls
app.get('/api/user/:userId/orders', async (req, res) => {
  try {
    const { userId } = req.params;

    // First get user info
    const user = await ServiceTimingTracker.track(
      req,
      'userService',
      () => callUserService(userId)
    );

    // Then get their orders
    const orders = await ServiceTimingTracker.track(
      req,
      'orderService',
      () => callOrderService(userId)
    );

    res.json({
      success: true,
      data: {
        user,
        orders
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Example 3: Route with parallel service calls
app.get('/api/user/:userId/profile', async (req, res) => {
  try {
    const { userId } = req.params;

    // Call multiple services in parallel
    const results = await ServiceTimingTracker.trackParallel(req, [
      { name: 'userService', call: () => callUserService(userId) },
      { name: 'orderService', call: () => callOrderService(userId) },
      { name: 'paymentService', call: () => callPaymentService(userId) }
    ]);

    // Extract results
    const [userResult, ordersResult, paymentResult] = results;

    res.json({
      success: true,
      data: {
        user: userResult.status === 'fulfilled' ? userResult.value : null,
        orders: ordersResult.status === 'fulfilled' ? ordersResult.value : null,
        payment: paymentResult.status === 'fulfilled' ? paymentResult.value : null
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Example 4: Complex orchestration with mixed sequential and parallel calls
app.get('/api/user/:userId/dashboard', async (req, res) => {
  try {
    const { userId } = req.params;

    // Step 1: Get user info first (required for subsequent calls)
    const user = await ServiceTimingTracker.track(
      req,
      'userService',
      () => callUserService(userId)
    );

    // Step 2: Get orders to extract product IDs
    const orders = await ServiceTimingTracker.track(
      req,
      'orderService',
      () => callOrderService(userId)
    );

    // Extract product IDs from orders (simulate)
    const productIds = ['P1', 'P2', 'P3'];

    // Step 3: Fetch products and payment info in parallel
    const results = await ServiceTimingTracker.trackParallel(req, [
      { name: 'productService', call: () => callProductService(productIds) },
      { name: 'paymentService', call: () => callPaymentService(userId) }
    ]);

    const [productsResult, paymentResult] = results;

    // Log performance warning if needed
    const totalTime = ServiceTimingTracker.getTotalServiceTime(req);
    if (totalTime > 500) {
      timingLogger.logPerformanceWarning(req, totalTime, 500);
    }

    res.json({
      success: true,
      data: {
        user,
        orders,
        products: productsResult.status === 'fulfilled' ? productsResult.value : [],
        payment: paymentResult.status === 'fulfilled' ? paymentResult.value : null
      },
      metadata: {
        totalServiceTime: `${totalTime.toFixed(2)}ms`
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Example 5: Using createTracker helper
app.get('/api/products/:category', async (req, res) => {
  try {
    const { category } = req.params;
    
    // Create a tracker for this request
    const trackProductService = ServiceTimingTracker.createTracker(req, 'productService');
    
    // Use the tracker
    const products = await trackProductService(() => 
      callProductService(['P1', 'P2', 'P3'])
    );

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Example 6: Manual timing inspection
app.get('/api/debug/timings', async (req, res) => {
  // Simulate some service calls
  await ServiceTimingTracker.track(req, 'service1', () => 
    new Promise(resolve => setTimeout(() => resolve({ data: 'test' }), 100))
  );
  
  await ServiceTimingTracker.track(req, 'service2', () => 
    new Promise(resolve => setTimeout(() => resolve({ data: 'test' }), 150))
  );

  // Get all timings
  const timings = ServiceTimingTracker.getTimings(req);
  const totalTime = ServiceTimingTracker.getTotalServiceTime(req);

  res.json({
    success: true,
    timings,
    totalServiceTime: `${totalTime.toFixed(2)}ms`
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(port, () => {
  console.log(`\n🚀 BFF Server running on http://localhost:${port}`);
  console.log('\nAvailable endpoints:');
  console.log(`  GET /api/user/:userId`);
  console.log(`  GET /api/user/:userId/orders`);
  console.log(`  GET /api/user/:userId/profile`);
  console.log(`  GET /api/user/:userId/dashboard`);
  console.log(`  GET /api/products/:category`);
  console.log(`  GET /api/debug/timings`);
  console.log('\nExample:');
  console.log(`  curl http://localhost:${port}/api/user/123/dashboard`);
  console.log('\nResponse headers will include:');
  console.log(`  X-Response-Time: Total BFF response time`);
  console.log(`  X-Service-Times: Individual service timings`);
  console.log('');
});

// ============================================
// ADDITIONAL NOTES
// ============================================

/*
RESPONSE HEADERS EXAMPLE:
-------------------------
X-Response-Time: 487.23ms
X-Service-Times: userService=152.34ms, orderService=203.45ms, productService=101.23ms, paymentService=251.67ms

LOGGER OUTPUT EXAMPLE:
---------------------
[INFO] API Response: {
  "timestamp": "2025-12-14T10:30:45.123Z",
  "method": "GET",
  "path": "/api/user/123/dashboard",
  "url": "/api/user/123/dashboard",
  "statusCode": 200,
  "bffResponseTime": "487.23ms",
  "serviceTimings": {
    "userService": "152.34ms",
    "orderService": "203.45ms",
    "productService": "101.23ms",
    "paymentService": "251.67ms"
  },
  "totalServiceTime": "708.69ms"
}

INTEGRATION WITH POPULAR LOGGERS:
---------------------------------
// Winston
const winston = require('winston');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});
const tracker = new ResponseTimeTracker({ logger });

// Pino
const pino = require('pino');
const logger = pino();
const tracker = new ResponseTimeTracker({ logger });

// Bunyan
const bunyan = require('bunyan');
const logger = bunyan.createLogger({ name: 'bff' });
const tracker = new ResponseTimeTracker({ logger });
*/
