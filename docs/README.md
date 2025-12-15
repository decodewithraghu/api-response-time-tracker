# API Response Time Tracker

A comprehensive Node.js module for tracking and logging API response times in Backend-For-Frontend (BFF) architecture. Track both BFF processing time and downstream service response times with automatic header attachment and structured logging.

## Features

- ✅ **Express Middleware** - Easy integration with Express applications
- ✅ **Response Time Tracking** - Automatically track BFF response times
- ✅ **Service Time Tracking** - Track individual downstream service call durations
- ✅ **Response Headers** - Attach timing information to response headers
- ✅ **Structured Logging** - Comprehensive logging with configurable logger support
- ✅ **Parallel & Sequential** - Support for both parallel and sequential service calls
- ✅ **Performance Warnings** - Automatic warnings for slow responses
- ✅ **Zero Dependencies** - No external dependencies required

## Installation

```bash
npm install
```

## Quick Start

```javascript
const express = require('express');
const { ResponseTimeTracker, ServiceTimingTracker } = require('./index');

const app = express();

// Initialize tracker
const tracker = new ResponseTimeTracker({
  logger: console,
  headerName: 'X-Response-Time',
  includeDownstreamTimes: true
});

// Apply middleware
app.use(tracker.middleware());

// Use in routes
app.get('/api/user/:id', async (req, res) => {
  // Track downstream service call
  const user = await ServiceTimingTracker.track(
    req,
    'userService',
    () => callUserService(req.params.id)
  );
  
  res.json({ user });
});

app.listen(3000);
```

## API Reference

### ResponseTimeTracker

Main middleware class for tracking BFF response times.

#### Constructor Options

```javascript
new ResponseTimeTracker({
  logger: console,              // Logger instance (default: console)
  headerName: 'X-Response-Time', // Response header name
  includeDownstreamTimes: true,  // Include service times in headers
  logLevel: 'info'               // Log level (info, warn, error)
})
```

#### Methods

- `middleware()` - Returns Express middleware function

### ServiceTimingTracker

Utility class for tracking downstream service calls.

#### Static Methods

##### track(req, serviceName, serviceCall)

Track a single service call.

```javascript
const result = await ServiceTimingTracker.track(
  req,
  'userService',
  () => callUserService(userId)
);
```

**Parameters:**
- `req` - Express request object
- `serviceName` - Name of the service (string)
- `serviceCall` - Async function that makes the service call

**Returns:** Promise with the result of the service call

##### trackParallel(req, serviceCalls)

Track multiple service calls in parallel.

```javascript
const results = await ServiceTimingTracker.trackParallel(req, [
  { name: 'userService', call: () => callUserService(userId) },
  { name: 'orderService', call: () => callOrderService(userId) }
]);
```

**Parameters:**
- `req` - Express request object
- `serviceCalls` - Array of `{name, call}` objects

**Returns:** Promise<Array> with Promise.allSettled results

##### createTracker(req, serviceName)

Create a reusable tracker function.

```javascript
const trackUser = ServiceTimingTracker.createTracker(req, 'userService');
const user = await trackUser(() => callUserService(userId));
```

##### getTimings(req)

Get all recorded service timings.

```javascript
const timings = ServiceTimingTracker.getTimings(req);
// { userService: 152.34, orderService: 203.45 }
```

##### getTotalServiceTime(req)

Get total time spent on downstream services.

```javascript
const total = ServiceTimingTracker.getTotalServiceTime(req);
// 355.79
```

### TimingLogger

Structured logging utility for timing information.

#### Constructor

```javascript
new TimingLogger(logger)
```

#### Methods

- `logRequest(req, additionalData)` - Log incoming request
- `logResponse(req, res, bffTime, serviceTimings)` - Log response with timings
- `logServiceCall(serviceName, duration, success, error)` - Log individual service call
- `logPerformanceWarning(req, bffTime, threshold)` - Log performance warnings
- `createStructuredLog(req, res, bffTime, serviceTimings)` - Create structured log object

## Usage Examples

### Example 1: Simple Route

```javascript
app.get('/api/user/:userId', async (req, res) => {
  const user = await ServiceTimingTracker.track(
    req,
    'userService',
    () => callUserService(req.params.userId)
  );
  
  res.json({ user });
});
```

### Example 2: Sequential Service Calls

```javascript
app.get('/api/user/:userId/orders', async (req, res) => {
  // First call
  const user = await ServiceTimingTracker.track(
    req,
    'userService',
    () => callUserService(req.params.userId)
  );

  // Second call
  const orders = await ServiceTimingTracker.track(
    req,
    'orderService',
    () => callOrderService(req.params.userId)
  );

  res.json({ user, orders });
});
```

### Example 3: Parallel Service Calls

```javascript
app.get('/api/user/:userId/profile', async (req, res) => {
  const results = await ServiceTimingTracker.trackParallel(req, [
    { name: 'userService', call: () => callUserService(userId) },
    { name: 'orderService', call: () => callOrderService(userId) },
    { name: 'paymentService', call: () => callPaymentService(userId) }
  ]);

  const [userResult, ordersResult, paymentResult] = results;

  res.json({
    user: userResult.value,
    orders: ordersResult.value,
    payment: paymentResult.value
  });
});
```

### Example 4: Complex Orchestration

```javascript
app.get('/api/user/:userId/dashboard', async (req, res) => {
  // Sequential: Get user first
  const user = await ServiceTimingTracker.track(
    req,
    'userService',
    () => callUserService(userId)
  );

  // Parallel: Get multiple resources
  const results = await ServiceTimingTracker.trackParallel(req, [
    { name: 'orderService', call: () => callOrderService(userId) },
    { name: 'productService', call: () => callProductService(['P1', 'P2']) },
    { name: 'paymentService', call: () => callPaymentService(userId) }
  ]);

  res.json({ user, ...results });
});
```

## Response Headers

The module automatically adds timing information to response headers:

```
X-Response-Time: 487.23ms
X-Service-Times: userService=152.34ms, orderService=203.45ms, productService=101.23ms
```

## Log Output

Example structured log output:

```json
{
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
```

## Integration with Popular Loggers

### Winston

```javascript
const winston = require('winston');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

const tracker = new ResponseTimeTracker({ logger });
```

### Pino

```javascript
const pino = require('pino');
const logger = pino();

const tracker = new ResponseTimeTracker({ logger });
```

### Bunyan

```javascript
const bunyan = require('bunyan');
const logger = bunyan.createLogger({ name: 'bff' });

const tracker = new ResponseTimeTracker({ logger });
```

## Running the Example

```bash
node example.js
```

Then test the endpoints:

```bash
# Simple endpoint
curl http://localhost:3000/api/user/123

# Sequential calls
curl http://localhost:3000/api/user/123/orders

# Parallel calls
curl http://localhost:3000/api/user/123/profile

# Complex orchestration
curl http://localhost:3000/api/user/123/dashboard
```

## Performance Considerations

- Uses `process.hrtime.bigint()` for high-precision timing
- Minimal overhead (~0.1ms per tracked operation)
- No blocking operations
- Efficient header attachment

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
