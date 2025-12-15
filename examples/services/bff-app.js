/**
 * BFF (Backend-For-Frontend) Application
 * Complete example with real service integration and timing tracking
 */

const express = require('express');
const { ServiceTimingTracker } = require('../index');
const TimingFactory = require('../src/patterns/TimingFactory');
const PerformanceObserver = require('../src/patterns/PerformanceObserver');
const { JSONLoggingStrategy, LoggingContext } = require('../src/patterns/LoggingStrategy');

// Import services
const UserService = require('./UserService');
const OrderService = require('./OrderService');
const PaymentService = require('./PaymentService');

// ============================================
// SETUP
// ============================================

const app = express();
const port = process.env.PORT || 3000;

// Initialize services
const userService = new UserService(process.env.USER_SERVICE_URL);
const orderService = new OrderService(process.env.ORDER_SERVICE_URL);
const paymentService = new PaymentService(process.env.PAYMENT_SERVICE_URL);

// Setup logging strategy (JSON for production)
const loggingContext = new LoggingContext(new JSONLoggingStrategy());

// Use factory pattern to create tracker
const tracker = TimingFactory.createTracker('production', {
  logger: loggingContext
});

// Setup performance observer
class PerformanceLogger {
  update(event, data) {
    if (event === 'slow_request') {
      loggingContext.warn('Slow Request Detected', data);
    } else if (event === 'error_request') {
      loggingContext.error('Error Request Detected', data);
    }
  }
}

PerformanceObserver.subscribe(new PerformanceLogger());

// Apply middleware
app.use(tracker.middleware());
app.use(express.json());

// Request ID middleware
app.use((req, res, next) => {
  req.id = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  res.setHeader('X-Request-Id', req.id);
  next();
});

// ============================================
// API ROUTES
// ============================================

/**
 * GET /api/users/:userId
 * Simple endpoint - single service call
 */
app.get('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Track user service call
    const user = await ServiceTimingTracker.track(
      req,
      'userService.getUserById',
      () => userService.getUserById(userId)
    );

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    loggingContext.error('Failed to fetch user', {
      error: error.message,
      userId: req.params.userId
    });
    
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/users/:userId/dashboard
 * Complex endpoint - multiple parallel service calls
 */
app.get('/api/users/:userId/dashboard', async (req, res) => {
  try {
    const { userId } = req.params;

    // Step 1: Get user profile (required first)
    const userProfile = await ServiceTimingTracker.track(
      req,
      'userService.getUserProfile',
      () => userService.getUserProfile(userId)
    );

    // Step 2: Fetch related data in parallel
    const results = await ServiceTimingTracker.trackParallel(req, [
      {
        name: 'orderService.getOrdersByUserId',
        call: () => orderService.getOrdersByUserId(userId)
      },
      {
        name: 'paymentService.getPaymentMethods',
        call: () => paymentService.getPaymentMethods(userId)
      },
      {
        name: 'orderService.getOrderHistory',
        call: () => orderService.getOrderHistory(userId, { limit: 10 })
      }
    ]);

    // Extract results
    const [ordersResult, paymentMethodsResult, orderHistoryResult] = results;

    // Record metrics
    const responseTime = ServiceTimingTracker.getTotalServiceTime(req);
    PerformanceObserver.recordRequest(req, responseTime, 200);

    res.json({
      success: true,
      data: {
        profile: userProfile,
        orders: ordersResult.status === 'fulfilled' ? ordersResult.value : [],
        paymentMethods: paymentMethodsResult.status === 'fulfilled' ? paymentMethodsResult.value : [],
        orderHistory: orderHistoryResult.status === 'fulfilled' ? orderHistoryResult.value : []
      },
      metadata: {
        requestId: req.id,
        totalServiceTime: `${responseTime.toFixed(2)}ms`
      }
    });
  } catch (error) {
    loggingContext.error('Dashboard fetch failed', {
      error: error.message,
      userId: req.params.userId
    });

    const responseTime = ServiceTimingTracker.getTotalServiceTime(req);
    PerformanceObserver.recordRequest(req, responseTime, 500);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/orders
 * Create order with payment processing
 */
app.post('/api/orders', async (req, res) => {
  try {
    const { userId, items, paymentMethodId } = req.body;

    // Validate user exists
    const user = await ServiceTimingTracker.track(
      req,
      'userService.getUserById',
      () => userService.getUserById(userId)
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Create order and process payment in sequence
    const order = await ServiceTimingTracker.track(
      req,
      'orderService.createOrder',
      () => orderService.createOrder({ userId, items })
    );

    const payment = await ServiceTimingTracker.track(
      req,
      'paymentService.processPayment',
      () => paymentService.processPayment({
        orderId: order.id,
        userId,
        paymentMethodId,
        amount: order.total
      })
    );

    // Update order status after payment
    const updatedOrder = await ServiceTimingTracker.track(
      req,
      'orderService.updateOrderStatus',
      () => orderService.updateOrderStatus(order.id, 'confirmed')
    );

    const responseTime = ServiceTimingTracker.getTotalServiceTime(req);
    PerformanceObserver.recordRequest(req, responseTime, 201);

    res.status(201).json({
      success: true,
      data: {
        order: updatedOrder,
        payment
      },
      metadata: {
        requestId: req.id,
        totalServiceTime: `${responseTime.toFixed(2)}ms`
      }
    });
  } catch (error) {
    loggingContext.error('Order creation failed', {
      error: error.message,
      body: req.body
    });

    const responseTime = ServiceTimingTracker.getTotalServiceTime(req);
    PerformanceObserver.recordRequest(req, responseTime, 500);

    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/search/users
 * Search users with pagination
 */
app.get('/api/search/users', async (req, res) => {
  try {
    const query = req.query;

    const users = await ServiceTimingTracker.track(
      req,
      'userService.searchUsers',
      () => userService.searchUsers(query)
    );

    const responseTime = ServiceTimingTracker.getTotalServiceTime(req);
    PerformanceObserver.recordRequest(req, responseTime, 200);

    res.json({
      success: true,
      data: users,
      metadata: {
        requestId: req.id,
        count: users.length,
        totalServiceTime: `${responseTime.toFixed(2)}ms`
      }
    });
  } catch (error) {
    loggingContext.error('User search failed', {
      error: error.message,
      query: req.query
    });

    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/metrics
 * Get performance metrics
 */
app.get('/api/metrics', (req, res) => {
  const metrics = PerformanceObserver.getMetrics();
  
  res.json({
    success: true,
    data: metrics
  });
});

/**
 * POST /api/metrics/reset
 * Reset performance metrics
 */
app.post('/api/metrics/reset', (req, res) => {
  PerformanceObserver.reset();
  
  res.json({
    success: true,
    message: 'Metrics reset successfully'
  });
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((err, req, res, next) => {
  loggingContext.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    path: req.path
  });

  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// ============================================
// START SERVER
// ============================================

if (require.main === module) {
  app.listen(port, () => {
    console.log(`\n🚀 BFF Server running on http://localhost:${port}`);
    console.log('\n📊 Available endpoints:');
    console.log(`  GET  /api/users/:userId`);
    console.log(`  GET  /api/users/:userId/dashboard`);
    console.log(`  POST /api/orders`);
    console.log(`  GET  /api/search/users`);
    console.log(`  GET  /api/metrics`);
    console.log(`  POST /api/metrics/reset`);
    console.log('\n📈 Monitoring:');
    console.log(`  - Response times tracked in headers`);
    console.log(`  - Service timings logged`);
    console.log(`  - Performance metrics collected`);
    console.log('');
  });
}

module.exports = app;
