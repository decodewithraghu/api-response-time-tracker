/**
 * Service Timing Tracker
 * Utility for tracking downstream service response times with nested call chain support
 */

class ServiceTimingTracker {
  /**
   * Initialize timing structure with call chain tracking
   * @private
   */
  static _initTimings(req) {
    if (!req.timings) {
      req.timings = {
        services: {},
        callChain: [],
        callStack: []  // Track current execution stack
      };
    }
    if (!req.timings.services) {
      req.timings.services = {};
    }
    if (!req.timings.callChain) {
      req.timings.callChain = [];
    }
    if (!req.timings.callStack) {
      req.timings.callStack = [];
    }
  }

  /**
   * Track time for a service call with nested chain support
   * @param {Object} req - Express request object
   * @param {string} serviceName - Name of the downstream service
   * @param {Function} serviceCall - Async function that makes the service call
   * @param {Object} options - Options { parentService: 'serviceName' }
   * @returns {Promise} - Result of the service call
   */
  static async track(req, serviceName, serviceCall, options = {}) {
    this._initTimings(req);
    
    const startTime = process.hrtime.bigint();
    const parentService = options.parentService || req.timings.callStack[req.timings.callStack.length - 1];
    
    // Add to call chain if not already present
    if (!req.timings.callChain.includes(serviceName)) {
      req.timings.callChain.push(serviceName);
    }
    
    // Push current service to stack (for nested calls)
    req.timings.callStack.push(serviceName);
    
    try {
      const result = await serviceCall();
      const endTime = process.hrtime.bigint();
      const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
      
      // Store timing with metadata
      req.timings.services[serviceName] = {
        duration_ms: parseFloat(duration.toFixed(2)),
        called: [],
        parent: parentService || null,
        status: 'success'
      };
      
      // Track parent-child relationship
      if (parentService && req.timings.services[parentService]) {
        if (!req.timings.services[parentService].called.includes(serviceName)) {
          req.timings.services[parentService].called.push(serviceName);
        }
      }
      
      // Pop from stack
      req.timings.callStack.pop();
      
      return result;
    } catch (error) {
      const endTime = process.hrtime.bigint();
      const duration = Number(endTime - startTime) / 1_000_000;
      
      // Record error timing
      req.timings.services[serviceName] = {
        duration_ms: parseFloat(duration.toFixed(2)),
        called: [],
        parent: parentService || null,
        status: 'error',
        error: error.message
      };
      
      // Track parent-child relationship even on error
      if (parentService && req.timings.services[parentService]) {
        if (!req.timings.services[parentService].called.includes(serviceName)) {
          req.timings.services[parentService].called.push(serviceName);
        }
      }
      
      // Pop from stack
      req.timings.callStack.pop();
      
      throw error;
    }
  }

  /**
   * Track multiple parallel service calls
   * @param {Object} req - Express request object
   * @param {Array} serviceCalls - Array of {name, call} objects
   * @returns {Promise<Array>} - Results of all service calls
   */
  static async trackParallel(req, serviceCalls) {
    const promises = serviceCalls.map(({ name, call }) => 
      this.track(req, name, call)
    );
    
    return Promise.allSettled(promises);
  }

  /**
   * Create a wrapper function for tracking service calls
   * @param {Object} req - Express request object
   * @param {string} serviceName - Name of the downstream service
   * @returns {Function} - Wrapper function
   */
  static createTracker(req, serviceName) {
    return async (serviceCall) => {
      return this.track(req, serviceName, serviceCall);
    };
  }

  /**
   * Get all recorded timings for the request
   * @param {Object} req - Express request object
   * @returns {Object} - Object with service timings and call chain
   */
  static getTimings(req) {
    return req.timings?.services || {};
  }

  /**
   * Get formatted timing summary for response
   * @param {Object} req - Express request object
   * @param {number} totalBffTime - Total BFF processing time in ms
   * @returns {Object} - Clean formatted timing summary
   */
  static getTimingSummary(req, totalBffTime) {
    const services = req.timings?.services || {};
    const callChain = req.timings?.callChain || [];
    
    // Calculate total service time
    const totalServiceTime = Object.values(services).reduce(
      (sum, svc) => sum + (typeof svc === 'object' ? svc.duration_ms : svc), 
      0
    );
    
    return {
      total_bff_ms: parseFloat(totalBffTime.toFixed(2)),
      total_service_ms: parseFloat(totalServiceTime.toFixed(2)),
      bff_processing_ms: parseFloat((totalBffTime - totalServiceTime).toFixed(2)),
      services,
      call_chain: ['bff', ...callChain]
    };
  }

  /**
   * Get total time spent on downstream services
   * @param {Object} req - Express request object
   * @returns {number} - Total time in milliseconds
   */
  static getTotalServiceTime(req) {
    const timings = this.getTimings(req);
    return Object.values(timings).reduce((sum, time) => {
      const duration = typeof time === 'object' ? time.duration_ms : time;
      return sum + duration;
    }, 0);
  }
}

module.exports = ServiceTimingTracker;
