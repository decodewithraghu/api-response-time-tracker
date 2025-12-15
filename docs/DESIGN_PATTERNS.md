# Design Patterns Implementation Guide

This document explains the design patterns used in the API Response Time Tracker module.

## Table of Contents
- [Factory Pattern](#factory-pattern)
- [Singleton Pattern](#singleton-pattern)
- [Observer Pattern](#observer-pattern)
- [Strategy Pattern](#strategy-pattern)

---

## Factory Pattern

### Purpose
Provides a centralized way to create timing tracker instances with preset configurations.

### Implementation
File: [patterns/TimingFactory.js](patterns/TimingFactory.js)

### Usage

```javascript
const TimingFactory = require('./patterns/TimingFactory');

// Create tracker with preset configuration
const tracker = TimingFactory.createTracker('production');

// Get singleton instance
const instance = TimingFactory.getTrackerInstance('myApp', 'development');
```

### Presets

- **default**: Standard configuration for general use
- **production**: Optimized for production with higher thresholds
- **development**: Verbose logging with lower thresholds
- **minimal**: Minimal logging, errors only

### Benefits
- Consistent configuration across the application
- Easy to switch between environments
- Centralized instance management
- Reduces boilerplate code

---

## Singleton Pattern

### Purpose
Ensures only one instance of certain classes exists throughout the application lifecycle.

### Implementation
Both `TimingFactory` and `PerformanceObserver` are implemented as singletons.

### Usage

```javascript
const PerformanceObserver = require('./patterns/PerformanceObserver');

// Always returns the same instance
const observer1 = PerformanceObserver;
const observer2 = PerformanceObserver;

console.log(observer1 === observer2); // true
```

### Benefits
- Shared state across the application
- Reduced memory footprint
- Global access point
- Thread-safe metric collection

---

## Observer Pattern

### Purpose
Enables monitoring of performance metrics and reacting to specific events (slow requests, errors, etc.).

### Implementation
File: [patterns/PerformanceObserver.js](patterns/PerformanceObserver.js)

### Usage

```javascript
const PerformanceObserver = require('./patterns/PerformanceObserver');

// Create observer
class EmailAlertObserver {
  update(event, data) {
    if (event === 'slow_request') {
      sendEmailAlert(`Slow request: ${data.path} - ${data.responseTime}ms`);
    }
  }
}

// Subscribe
const alertObserver = new EmailAlertObserver();
PerformanceObserver.subscribe(alertObserver);

// Observer will be notified automatically when events occur
```

### Events

- **request_completed**: Every request completion
- **slow_request**: When response time exceeds threshold
- **error_request**: When request results in 4xx/5xx status

### Real-World Use Cases

```javascript
// Datadog integration
class DatadogObserver {
  update(event, data) {
    if (event === 'request_completed') {
      datadog.increment('api.requests');
      datadog.histogram('api.response_time', data.responseTime);
    }
  }
}

// Slack notifications
class SlackObserver {
  update(event, data) {
    if (event === 'slow_request' && data.responseTime > 5000) {
      slack.send(`🐌 CRITICAL: ${data.path} took ${data.responseTime}ms`);
    }
  }
}

// Circuit breaker
class CircuitBreakerObserver {
  constructor() {
    this.errorCount = 0;
    this.threshold = 10;
  }
  
  update(event, data) {
    if (event === 'error_request') {
      this.errorCount++;
      if (this.errorCount >= this.threshold) {
        circuitBreaker.open();
      }
    }
  }
}
```

### Benefits
- Decoupled notification system
- Easy to add new monitoring integrations
- Real-time performance tracking
- Flexible event handling

---

## Strategy Pattern

### Purpose
Allows switching between different logging strategies at runtime based on environment or requirements.

### Implementation
File: [patterns/LoggingStrategy.js](patterns/LoggingStrategy.js)

### Available Strategies

#### 1. ConsoleLoggingStrategy
Simple console output with timestamps.

```javascript
const { ConsoleLoggingStrategy, LoggingContext } = require('./patterns/LoggingStrategy');

const logger = new LoggingContext(new ConsoleLoggingStrategy());
logger.info('Request completed', { time: '250ms' });

// Output: [2025-12-14T10:30:45.123Z] [INFO] Request completed { time: '250ms' }
```

#### 2. JSONLoggingStrategy
Outputs logs in JSON format for parsing by log aggregators.

```javascript
const logger = new LoggingContext(new JSONLoggingStrategy());
logger.info('Request completed', { time: '250ms' });

// Output: {"@timestamp":"2025-12-14T10:30:45.123Z","level":"INFO","message":"Request completed","time":"250ms"}
```

#### 3. StructuredLoggingStrategy
Rich structured logs with environment and process information.

```javascript
const logger = new LoggingContext(new StructuredLoggingStrategy());
logger.info('Request completed', { time: '250ms' });

// Output: Detailed JSON with timestamp, level, message, data, environment, pid
```

#### 4. SilentLoggingStrategy
No output - useful for testing.

```javascript
const logger = new LoggingContext(new SilentLoggingStrategy());
logger.info('This will not be logged'); // No output
```

#### 5. AggregatedLoggingStrategy
Buffers logs and flushes periodically for batch processing.

```javascript
const logger = new LoggingContext(new AggregatedLoggingStrategy());
// Logs are buffered and flushed every 5 seconds or when buffer is full
```

### Runtime Strategy Switching

```javascript
const logger = new LoggingContext(new ConsoleLoggingStrategy());

// Switch to JSON logging in production
if (process.env.NODE_ENV === 'production') {
  logger.setStrategy(new JSONLoggingStrategy());
}

// Switch to silent logging in tests
if (process.env.NODE_ENV === 'test') {
  logger.setStrategy(new SilentLoggingStrategy());
}
```

### Custom Strategy

```javascript
const { LoggingStrategy } = require('./patterns/LoggingStrategy');

class CustomLoggingStrategy extends LoggingStrategy {
  log(level, message, data) {
    // Your custom logging implementation
    sendToCustomLogger(level, message, data);
  }
}

const logger = new LoggingContext(new CustomLoggingStrategy());
```

### Benefits
- Environment-specific logging
- Easy integration with different logging systems
- Runtime flexibility
- Testability (silent strategy)
- Extensible for custom needs

---

## Pattern Combination Example

Here's how all patterns work together:

```javascript
const express = require('express');
const TimingFactory = require('./patterns/TimingFactory');
const PerformanceObserver = require('./patterns/PerformanceObserver');
const { JSONLoggingStrategy, LoggingContext } = require('./patterns/LoggingStrategy');

const app = express();

// Strategy Pattern: Choose logging strategy
const logger = new LoggingContext(
  process.env.NODE_ENV === 'production' 
    ? new JSONLoggingStrategy() 
    : new ConsoleLoggingStrategy()
);

// Factory Pattern: Create tracker with preset
const tracker = TimingFactory.createTracker('production', { logger });

// Singleton Pattern: Use global performance observer
class MonitoringObserver {
  update(event, data) {
    if (event === 'slow_request') {
      logger.warn('Slow request detected', data);
    }
  }
}

// Observer Pattern: Subscribe to performance events
PerformanceObserver.subscribe(new MonitoringObserver());

app.use(tracker.middleware());

// Your routes here...
```

---

## Testing Patterns

### Factory Reset for Tests

```javascript
beforeEach(() => {
  TimingFactory.reset(); // Clear all instances
});
```

### Observer Unsubscribe

```javascript
const observer = new MyObserver();
PerformanceObserver.subscribe(observer);

// Later...
PerformanceObserver.unsubscribe(observer);
```

### Silent Strategy for Tests

```javascript
const { SilentLoggingStrategy, LoggingContext } = require('./patterns/LoggingStrategy');

const testLogger = new LoggingContext(new SilentLoggingStrategy());
const tracker = new ResponseTimeTracker({ logger: testLogger });
```

---

## Benefits Summary

| Pattern | Key Benefit |
|---------|-------------|
| Factory | Consistent object creation |
| Singleton | Shared state & memory efficiency |
| Observer | Decoupled event handling |
| Strategy | Runtime flexibility |

These patterns make the module:
- ✅ **Maintainable**: Easy to modify and extend
- ✅ **Testable**: Mockable and resettable
- ✅ **Flexible**: Adaptable to different environments
- ✅ **Scalable**: Easy to add new features
- ✅ **Professional**: Industry-standard patterns
