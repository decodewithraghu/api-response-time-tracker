/**
 * Response Time Tracker Middleware
 * Tracks and logs API response times in BFF architecture
 */

class ResponseTimeTracker {
  constructor(options = {}) {
    this.logger = options.logger || console;
    this.headerName = options.headerName || 'X-Response-Time';
    this.includeDownstreamTimes = options.includeDownstreamTimes !== false;
    this.logLevel = options.logLevel || 'info';
  }

  /**
   * Express middleware to track BFF response time
   */
  middleware() {
    return (req, res, next) => {
      // Start time for BFF processing
      const startTime = process.hrtime.bigint();
      req.timings = {
        bffStart: startTime,
        services: {}
      };

      // Override res.send to capture when response is sent
      const originalSend = res.send;
      res.send = function(data) {
        // Calculate BFF total time
        const endTime = process.hrtime.bigint();
        const bffTime = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

        // Attach timing headers
        res.set(this.headerName, `${bffTime.toFixed(2)}ms`);
        
        if (this.includeDownstreamTimes && req.timings.services) {
          const serviceTimings = Object.entries(req.timings.services)
            .map(([name, data]) => {
              const duration = typeof data === 'number' ? data : data.duration_ms;
              const serviceName = (typeof data === 'object' && data.status === 'error') ? `${name}_error` : name;
              return `${serviceName}=${duration.toFixed(2)}ms`;
            })
            .join(', ');
          
          if (serviceTimings) {
            res.set('X-Service-Times', serviceTimings);
          }
        }

        // Log timing information
        this._logTimings(req, bffTime);

        // Call original send
        return originalSend.call(res, data);
      }.bind(this);

      next();
    };
  }

  /**
   * Log timing information
   */
  _logTimings(req, bffTime) {
    const logData = {
      method: req.method,
      path: req.path,
      url: req.originalUrl || req.url,
      bffResponseTime: `${bffTime.toFixed(2)}ms`,
      statusCode: req.res?.statusCode,
      timestamp: new Date().toISOString()
    };

    if (this.includeDownstreamTimes && req.timings.services) {
      logData.serviceTimings = {};
      for (const [serviceName, data] of Object.entries(req.timings.services)) {
        const duration = typeof data === 'number' ? data : data.duration_ms;
        logData.serviceTimings[serviceName] = `${duration.toFixed(2)}ms`;
      }
    }

    // Calculate total service time
    if (logData.serviceTimings && Object.keys(logData.serviceTimings).length > 0) {
      const totalServiceTime = Object.values(req.timings.services).reduce((sum, data) => {
        const duration = typeof data === 'number' ? data : data.duration_ms;
        return sum + duration;
      }, 0);
      logData.totalServiceTime = `${totalServiceTime.toFixed(2)}ms`;
    }

    // Log using the configured logger
    if (typeof this.logger[this.logLevel] === 'function') {
      this.logger[this.logLevel]('API Response Time', logData);
    } else {
      this.logger.log(logData);
    }
  }
}

module.exports = ResponseTimeTracker;
