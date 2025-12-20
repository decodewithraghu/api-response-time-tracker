/**
 * Logger Integration
 * Provides structured logging for response times
 */

class TimingLogger {
  constructor(logger = console) {
    this.logger = logger;
  }

  /**
   * Log request timing information
   */
  logRequest(req, additionalData = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      url: req.originalUrl || req.url,
      headers: {
        'user-agent': req.headers['user-agent'],
        'x-request-id': req.headers['x-request-id'],
        'x-correlation-id': req.headers['x-correlation-id']
      },
      ...additionalData
    };

    this.logger.info('Incoming Request', logEntry);
  }

  /**
   * Log response with timing information
   */
  logResponse(req, res, bffTime, serviceTimings = {}) {
    const totalServiceTime = Object.values(serviceTimings).reduce((sum, time) => sum + time, 0);
    
    const logEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      url: req.originalUrl || req.url,
      statusCode: res.statusCode,
      timings: {
        bffResponseTime: `${bffTime.toFixed(2)}ms`,
        totalServiceTime: `${totalServiceTime.toFixed(2)}ms`,
        services: {}
      }
    };

    // Add individual service timings
    for (const [serviceName, data] of Object.entries(serviceTimings)) {
      const duration = typeof data === 'number' ? data : data.duration_ms;
      logEntry.timings.services[serviceName] = `${duration.toFixed(2)}ms`;
    }

    // Log level based on response time
    const logLevel = this._determineLogLevel(bffTime, res.statusCode);
    
    if (typeof this.logger[logLevel] === 'function') {
      this.logger[logLevel]('API Response', logEntry);
    } else {
      this.logger.log(logEntry);
    }
  }

  /**
   * Log service call timing
   */
  logServiceCall(serviceName, duration, success = true, error = null) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      service: serviceName,
      duration: `${duration.toFixed(2)}ms`,
      success
    };

    if (error) {
      logEntry.error = {
        message: error.message,
        code: error.code,
        stack: error.stack
      };
    }

    const logLevel = success ? 'info' : 'error';
    if (typeof this.logger[logLevel] === 'function') {
      this.logger[logLevel](`Service Call: ${serviceName}`, logEntry);
    } else {
      this.logger.log(logEntry);
    }
  }

  /**
   * Log performance warning if response time exceeds threshold
   */
  logPerformanceWarning(req, bffTime, threshold = 1000) {
    if (bffTime > threshold) {
      const logEntry = {
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        url: req.originalUrl || req.url,
        bffResponseTime: `${bffTime.toFixed(2)}ms`,
        threshold: `${threshold}ms`,
        message: `Response time exceeded ${threshold}ms threshold`
      };

      if (req.timings?.services) {
        logEntry.serviceTimings = {};
        for (const [serviceName, data] of Object.entries(req.timings.services)) {
          const duration = typeof data === 'number' ? data : data.duration_ms;
          logEntry.serviceTimings[serviceName] = `${duration.toFixed(2)}ms`;
        }
      }

      if (typeof this.logger.warn === 'function') {
        this.logger.warn('Performance Warning', logEntry);
      } else {
        this.logger.log(logEntry);
      }
    }
  }

  /**
   * Determine log level based on response time and status code
   */
  _determineLogLevel(bffTime, statusCode) {
    if (statusCode >= 500) return 'error';
    if (statusCode >= 400) return 'warn';
    if (bffTime > 2000) return 'warn';
    return 'info';
  }

  /**
   * Create structured log for aggregation/monitoring systems
   */
  createStructuredLog(req, res, bffTime, serviceTimings = {}) {
    return {
      '@timestamp': new Date().toISOString(),
      level: this._determineLogLevel(bffTime, res?.statusCode),
      message: 'API Request Completed',
      request: {
        method: req.method,
        path: req.path,
        url: req.originalUrl || req.url,
        headers: {
          'user-agent': req.headers['user-agent'],
          'x-request-id': req.headers['x-request-id']
        }
      },
      response: {
        statusCode: res?.statusCode,
        bffResponseTime: bffTime,
        totalServiceTime: Object.values(serviceTimings).reduce((sum, time) => sum + time, 0)
      },
      services: serviceTimings,
      performance: {
        slow: bffTime > 1000,
        veryFast: bffTime < 100
      }
    };
  }
}

module.exports = TimingLogger;
