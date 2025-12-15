/**
 * Observer Pattern Implementation
 * Monitors performance metrics and notifies subscribers
 */

class PerformanceObserver {
  constructor() {
    this.observers = [];
    this.metrics = {
      totalRequests: 0,
      slowRequests: 0,
      errorRequests: 0,
      averageResponseTime: 0,
      requestsByEndpoint: new Map()
    };
  }

  /**
   * Subscribe to performance events
   */
  subscribe(observer) {
    if (typeof observer.update !== 'function') {
      throw new Error('Observer must implement update method');
    }
    this.observers.push(observer);
  }

  /**
   * Unsubscribe from performance events
   */
  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  /**
   * Notify all observers
   */
  notify(event, data) {
    this.observers.forEach(observer => {
      try {
        observer.update(event, data);
      } catch (error) {
        console.error('Observer update failed:', error);
      }
    });
  }

  /**
   * Record request metrics
   */
  recordRequest(req, responseTime, statusCode) {
    this.metrics.totalRequests++;
    
    // Update average response time
    const previousTotal = this.metrics.averageResponseTime * (this.metrics.totalRequests - 1);
    this.metrics.averageResponseTime = (previousTotal + responseTime) / this.metrics.totalRequests;

    // Track slow requests
    if (responseTime > 1000) {
      this.metrics.slowRequests++;
      this.notify('slow_request', {
        path: req.path,
        responseTime,
        threshold: 1000
      });
    }

    // Track errors
    if (statusCode >= 400) {
      this.metrics.errorRequests++;
      this.notify('error_request', {
        path: req.path,
        statusCode,
        responseTime
      });
    }

    // Track by endpoint
    const endpoint = `${req.method} ${req.path}`;
    const endpointStats = this.metrics.requestsByEndpoint.get(endpoint) || {
      count: 0,
      totalTime: 0,
      avgTime: 0
    };
    
    endpointStats.count++;
    endpointStats.totalTime += responseTime;
    endpointStats.avgTime = endpointStats.totalTime / endpointStats.count;
    
    this.metrics.requestsByEndpoint.set(endpoint, endpointStats);

    // Notify general request completion
    this.notify('request_completed', {
      path: req.path,
      method: req.method,
      responseTime,
      statusCode
    });
  }

  /**
   * Get current metrics
   */
  getMetrics() {
    return {
      ...this.metrics,
      requestsByEndpoint: Object.fromEntries(this.metrics.requestsByEndpoint)
    };
  }

  /**
   * Reset metrics
   */
  reset() {
    this.metrics = {
      totalRequests: 0,
      slowRequests: 0,
      errorRequests: 0,
      averageResponseTime: 0,
      requestsByEndpoint: new Map()
    };
  }
}

// Export singleton instance
module.exports = new PerformanceObserver();
