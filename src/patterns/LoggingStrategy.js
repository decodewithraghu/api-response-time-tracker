/**
 * Strategy Pattern Implementation
 * Different logging strategies for various environments
 */

class LoggingStrategy {
  log(level, message, data) {
    throw new Error('log method must be implemented');
  }
}

class ConsoleLoggingStrategy extends LoggingStrategy {
  log(level, message, data) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    
    console[level] ? console[level](logMessage, data) : console.log(logMessage, data);
  }
}

class JSONLoggingStrategy extends LoggingStrategy {
  log(level, message, data) {
    const logEntry = {
      '@timestamp': new Date().toISOString(),
      level: level.toUpperCase(),
      message,
      ...data
    };
    
    console.log(JSON.stringify(logEntry));
  }
}

class StructuredLoggingStrategy extends LoggingStrategy {
  log(level, message, data) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      message,
      data,
      environment: process.env.NODE_ENV || 'development',
      pid: process.pid
    };
    
    console.log(JSON.stringify(logEntry, null, 2));
  }
}

class SilentLoggingStrategy extends LoggingStrategy {
  log(level, message, data) {
    // Do nothing - useful for testing
  }
}

class AggregatedLoggingStrategy extends LoggingStrategy {
  constructor() {
    super();
    this.buffer = [];
    this.maxBufferSize = 100;
    this.flushInterval = 5000;
    
    // Auto-flush periodically
    this.flushTimer = setInterval(() => this.flush(), this.flushInterval);
  }

  log(level, message, data) {
    this.buffer.push({
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      message,
      data
    });

    if (this.buffer.length >= this.maxBufferSize) {
      this.flush();
    }
  }

  flush() {
    if (this.buffer.length === 0) return;

    console.log('=== Flushing Log Buffer ===');
    console.log(JSON.stringify(this.buffer, null, 2));
    this.buffer = [];
  }

  stop() {
    clearInterval(this.flushTimer);
    this.flush();
  }
}

class LoggingContext {
  constructor(strategy) {
    this.strategy = strategy || new ConsoleLoggingStrategy();
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  info(message, data) {
    this.strategy.log('info', message, data);
  }

  warn(message, data) {
    this.strategy.log('warn', message, data);
  }

  error(message, data) {
    this.strategy.log('error', message, data);
  }

  debug(message, data) {
    this.strategy.log('debug', message, data);
  }
}

module.exports = {
  LoggingStrategy,
  ConsoleLoggingStrategy,
  JSONLoggingStrategy,
  StructuredLoggingStrategy,
  SilentLoggingStrategy,
  AggregatedLoggingStrategy,
  LoggingContext
};
