# Quick Start Guide

Get started with API Response Time Tracker in 5 minutes!

## Installation

```bash
cd c:\projects\js\benchmarking
npm install
```

## Usage in Your Service

### Step 1: Import the Module

```javascript
const express = require('express');
const { ResponseTimeTracker, ServiceTimingTracker } = require('./index');

const app = express();
```

### Step 2: Apply Middleware

```javascript
const tracker = new ResponseTimeTracker({
  logger: console,
  headerName: 'X-Response-Time',
  includeDownstreamTimes: true
});

app.use(tracker.middleware());
```

### Step 3: Track Service Calls

```javascript
app.get('/api/users/:id', async (req, res) => {
  try {
    // Single service call
    const user = await ServiceTimingTracker.track(
      req,
      'userService',
      () => getUserFromDatabase(req.params.id)
    );
    
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Step 4: Track Parallel Calls (BFF Pattern)

```javascript
app.get('/api/dashboard/:userId', async (req, res) => {
  const { userId } = req.params;
  
  // Parallel service calls
  const results = await ServiceTimingTracker.trackParallel(req, [
    { name: 'userService', call: () => getUserData(userId) },
    { name: 'orderService', call: () => getOrders(userId) },
    { name: 'paymentService', call: () => getPayments(userId) }
  ]);
  
  const [user, orders, payments] = results;
  
  res.json({
    user: user.value,
    orders: orders.value,
    payments: payments.value
  });
});
```

## Response Headers

Your API will automatically include timing headers:

```http
HTTP/1.1 200 OK
X-Response-Time: 487.23ms
X-Service-Times: userService=152.34ms, orderService=203.45ms, paymentService=251.67ms
```

## Console Logs

```json
{
  "timestamp": "2025-12-14T10:30:45.123Z",
  "method": "GET",
  "path": "/api/dashboard/123",
  "bffResponseTime": "487.23ms",
  "serviceTimings": {
    "userService": "152.34ms",
    "orderService": "203.45ms",
    "paymentService": "251.67ms"
  },
  "totalServiceTime": "607.04ms"
}
```

## Run Tests

```bash
npm test
```

## Run Example

```bash
npm run example
# Visit http://localhost:3000
```

## Run Complete BFF Application

```bash
npm start
# Test: curl http://localhost:3000/api/users/123/dashboard
```

## Next Steps

- 📖 Read [DESIGN_PATTERNS.md](DESIGN_PATTERNS.md) for advanced patterns
- 💡 Check [USAGE_EXAMPLES.js](USAGE_EXAMPLES.js) for more examples
- 🧪 Review [TESTING.md](TESTING.md) for testing guide
- 📚 See [README.md](README.md) for full documentation

## Common Patterns

### Sequential Calls (one depends on another)

```javascript
const user = await ServiceTimingTracker.track(req, 'getUser', 
  () => getUser(userId)
);

const profile = await ServiceTimingTracker.track(req, 'getProfile', 
  () => getProfile(user.profileId)
);
```

### With Error Handling

```javascript
try {
  const data = await ServiceTimingTracker.track(req, 'primaryService',
    () => fetchFromPrimary()
  );
} catch (error) {
  // Fallback is also tracked
  const data = await ServiceTimingTracker.track(req, 'fallbackService',
    () => fetchFromFallback()
  );
}
```

### Get Timing Information

```javascript
const timings = ServiceTimingTracker.getTimings(req);
const total = ServiceTimingTracker.getTotalServiceTime(req);

console.log(`Total service time: ${total.toFixed(2)}ms`);
```

## Support

For issues or questions, check the documentation files or create an issue in your project repository.
