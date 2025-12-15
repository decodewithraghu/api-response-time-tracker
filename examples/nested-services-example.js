/**
 * Real-World BFF Example with Nested Service Orchestration
 * 
 * Demonstrates:
 * - Service A calls Service B
 * - Service B calls Service C
 * - Full call chain tracking (BFF → A → B → C)
 * - Clean timing response format
 */

const express = require('express');
const { ResponseTimeTracker, ServiceTimingTracker, RestApiService } = require('../index');

const app = express();
app.use(express.json());

// ============================================
// SETUP TIMING MIDDLEWARE
// ============================================

const tracker = new ResponseTimeTracker({
  logger: console,
  headerName: 'X-Response-Time',
  includeDownstreamTimes: true
});

app.use(tracker.middleware());

// ============================================
// MOCK DOWNSTREAM SERVICES
// ============================================

/**
 * Service C - Leaf service (makes no further calls)
 * Returns pricing data
 */
class PricingService extends RestApiService {
  constructor() {
    super({
      serviceName: 'pricing-service',
      baseURL: 'http://localhost:3003',
      timeout: 3000
    });
  }

  async getPricing(productId) {
    // Simulate service C processing time
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      productId,
      price: 99.99,
      currency: 'USD',
      discount: 10
    };
  }
}

/**
 * Service B - Calls Service C
 * Enriches product data with pricing
 */
class ProductService extends RestApiService {
  constructor() {
    super({
      serviceName: 'product-service',
      baseURL: 'http://localhost:3002',
      timeout: 3000
    });
    
    this.pricingService = new PricingService();
  }

  async getProduct(req, productId) {
    // Simulate service B processing time
    await new Promise(resolve => setTimeout(resolve, 150));
    
    const product = {
      id: productId,
      name: 'Sample Product',
      category: 'Electronics'
    };
    
    // Service B calls Service C
    const pricing = await ServiceTimingTracker.track(
      req, 
      'pricing-service',
      () => this.pricingService.getPricing(productId)
    );
    
    return {
      ...product,
      ...pricing
    };
  }
}

/**
 * Service A - Calls Service B
 * Fetches user's order with product details
 */
class OrderService extends RestApiService {
  constructor() {
    super({
      serviceName: 'order-service',
      baseURL: 'http://localhost:3001',
      timeout: 3000
    });
    
    this.productService = new ProductService();
  }

  async getOrder(req, orderId) {
    // Simulate service A processing time
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const order = {
      id: orderId,
      userId: '123',
      status: 'pending',
      productId: 'prod-456'
    };
    
    // Service A calls Service B
    const product = await ServiceTimingTracker.track(
      req,
      'product-service',
      () => this.productService.getProduct(req, order.productId)
    );
    
    return {
      ...order,
      product
    };
  }
}

// ============================================
// BFF ENDPOINTS
// ============================================

/**
 * BFF Endpoint - Orchestrates the entire flow
 * BFF → Order Service (A) → Product Service (B) → Pricing Service (C)
 */
app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const orderService = new OrderService();
    
    // BFF calls Service A (which calls B, which calls C)
    const order = await ServiceTimingTracker.track(
      req,
      'order-service',
      () => orderService.getOrder(req, orderId)
    );
    
    // Get formatted timing summary
    const totalBffTime = req.responseTime || 0;
    const timingSummary = ServiceTimingTracker.getTimingSummary(req, totalBffTime);
    
    res.json({
      success: true,
      data: order,
      _timing: timingSummary
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Simpler example - Parallel service calls (no nesting)
 */
app.get('/api/dashboard/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Parallel calls (no nesting)
    const [user, orders, recommendations] = await Promise.all([
      ServiceTimingTracker.track(req, 'user-service', async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return { id: userId, name: 'John Doe' };
      }),
      
      ServiceTimingTracker.track(req, 'order-service', async () => {
        await new Promise(resolve => setTimeout(resolve, 150));
        return [{ id: '001', status: 'delivered' }];
      }),
      
      ServiceTimingTracker.track(req, 'recommendation-service', async () => {
        await new Promise(resolve => setTimeout(resolve, 80));
        return ['Product A', 'Product B'];
      })
    ]);
    
    const totalBffTime = req.responseTime || 0;
    const timingSummary = ServiceTimingTracker.getTimingSummary(req, totalBffTime);
    
    res.json({
      success: true,
      data: { user, orders, recommendations },
      _timing: timingSummary
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Debug endpoint - View timing details
 */
app.get('/api/debug/timing-example', (req, res) => {
  res.json({
    message: 'API Response Time Tracker - Nested Service Example',
    examples: {
      nested_chain: {
        endpoint: 'GET /api/orders/:orderId',
        description: 'Demonstrates nested service calls: BFF → A → B → C',
        call_chain: ['bff', 'order-service', 'product-service', 'pricing-service'],
        response_format: {
          total_bff_ms: '~450-500ms',
          total_service_ms: '~450ms',
          bff_processing_ms: '~0-50ms',
          services: {
            'order-service': {
              duration_ms: 200,
              called: ['product-service'],
              parent: null,
              status: 'success'
            },
            'product-service': {
              duration_ms: 150,
              called: ['pricing-service'],
              parent: 'order-service',
              status: 'success'
            },
            'pricing-service': {
              duration_ms: 100,
              called: [],
              parent: 'product-service',
              status: 'success'
            }
          }
        }
      },
      parallel_calls: {
        endpoint: 'GET /api/dashboard/:userId',
        description: 'Demonstrates parallel service calls (no nesting)',
        call_chain: ['bff', 'user-service', 'order-service', 'recommendation-service']
      }
    }
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 BFF Server with Nested Service Tracking`);
  console.log(`   Running on http://localhost:${PORT}\n`);
  console.log('Examples:');
  console.log('  Nested Chain:  curl http://localhost:3000/api/orders/12345');
  console.log('  Parallel:      curl http://localhost:3000/api/dashboard/user123');
  console.log('  Debug Info:    curl http://localhost:3000/api/debug/timing-example\n');
  console.log('Response includes:');
  console.log('  - total_bff_ms: Complete request time');
  console.log('  - services: Each service with duration, parent, and children');
  console.log('  - call_chain: Order of service execution\n');
});

module.exports = app;
