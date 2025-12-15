/**
 * Factory Pattern Implementation
 * Creates timing tracker instances with different configurations
 */

const { ResponseTimeTracker, TimingLogger } = require('..');

class TimingFactory {
  constructor() {
    this.trackerInstances = new Map();
    this.loggerInstances = new Map();
  }

  /**
   * Singleton pattern - Get or create a logger instance
   */
  getLogger(name = 'default', config = {}) {
    if (!this.loggerInstances.has(name)) {
      const logger = this._createLogger(config);
      this.loggerInstances.set(name, new TimingLogger(logger));
    }
    return this.loggerInstances.get(name);
  }

  /**
   * Factory method - Create response time tracker with preset configurations
   */
  createTracker(preset = 'default', customOptions = {}) {
    const presets = {
      default: {
        logger: console,
        headerName: 'X-Response-Time',
        includeDownstreamTimes: true,
        logLevel: 'info'
      },
      production: {
        logger: console,
        headerName: 'X-Response-Time',
        includeDownstreamTimes: true,
        logLevel: 'warn',
        performanceThreshold: 1000
      },
      development: {
        logger: console,
        headerName: 'X-Response-Time',
        includeDownstreamTimes: true,
        logLevel: 'info',
        performanceThreshold: 500,
        verbose: true
      },
      minimal: {
        logger: console,
        headerName: 'X-Response-Time',
        includeDownstreamTimes: false,
        logLevel: 'error'
      }
    };

    const config = { ...presets[preset], ...customOptions };
    return new ResponseTimeTracker(config);
  }

  /**
   * Get singleton tracker instance
   */
  getTrackerInstance(name = 'default', preset = 'default') {
    if (!this.trackerInstances.has(name)) {
      this.trackerInstances.set(name, this.createTracker(preset));
    }
    return this.trackerInstances.get(name);
  }

  /**
   * Private method to create logger based on configuration
   */
  _createLogger(config = {}) {
    // In production, you might integrate Winston, Pino, etc.
    if (config.type === 'winston') {
      // Example: return winston.createLogger(config.options);
    }
    
    return config.logger || console;
  }

  /**
   * Reset all instances (useful for testing)
   */
  reset() {
    this.trackerInstances.clear();
    this.loggerInstances.clear();
  }
}

// Export singleton instance
module.exports = new TimingFactory();
