# API Response Time Tracker - Testing Guide

## Running Tests

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Verbose Output
```bash
npm run test:verbose
```

### View Coverage Report
```bash
npm test
# Coverage report will be in ./coverage directory
```

## Test Structure

### Unit Tests
- `__tests__/ResponseTimeTracker.test.js` - Middleware tests
- `__tests__/ServiceTimingTracker.test.js` - Service tracking tests
- `__tests__/TimingLogger.test.js` - Logger tests

### Integration Tests
- `__tests__/integration.test.js` - End-to-end request flow tests

## Test Coverage

The test suite covers:
- ✅ Middleware initialization and timing tracking
- ✅ Response header attachment
- ✅ Service call tracking (single and parallel)
- ✅ Error handling and recovery
- ✅ Logging with different log levels
- ✅ Performance warnings
- ✅ Custom configurations
- ✅ Complete request lifecycle

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run tests:**
   ```bash
   npm test
   ```

3. **Expected output:**
   ```
   PASS  __tests__/ResponseTimeTracker.test.js
   PASS  __tests__/ServiceTimingTracker.test.js
   PASS  __tests__/TimingLogger.test.js
   PASS  __tests__/integration.test.js

   Test Suites: 4 passed, 4 total
   Tests:       XX passed, XX total
   Coverage:    > 80%
   ```

## Running the Example Application

### Basic Example
```bash
npm run example
```

### BFF Application (with real services)
```bash
npm start
```

Visit `http://localhost:3000` and test the endpoints:
```bash
curl http://localhost:3000/api/users/123
curl http://localhost:3000/api/users/123/dashboard
curl http://localhost:3000/api/metrics
```

## Writing New Tests

### Test Template

```javascript
const { ServiceTimingTracker } = require('../index');

describe('MyFeature', () => {
  let req;

  beforeEach(() => {
    req = {
      timings: { services: {} }
    };
  });

  test('should do something', async () => {
    const result = await ServiceTimingTracker.track(
      req,
      'testService',
      () => Promise.resolve({ data: 'test' })
    );

    expect(result).toEqual({ data: 'test' });
    expect(req.timings.services.testService).toBeDefined();
  });
});
```

## Continuous Integration

Add to your CI/CD pipeline:

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
```
