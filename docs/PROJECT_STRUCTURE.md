# Project Structure

```
c:\projects\js\benchmarking\
│
├── index.js                    # Main entry point - imports from src/
├── package.json                # Dependencies and scripts
├── README.md                   # Full documentation hub
├── example.js                  # Basic example with mock services
├── USAGE_EXAMPLES.js           # 10+ usage examples
│
├── src/                        # Source code (professional npm package structure)
│   ├── index.js                    # Re-exports core modules
│   ├── ResponseTimeTracker.js      # Express middleware for BFF timing
│   ├── ServiceTimingTracker.js     # Utility for tracking service calls
│   ├── TimingLogger.js             # Structured logging utility
│   │
│   └── patterns/                   # Design Pattern Implementations
│       ├── index.js                    # Pattern exports
│       ├── TimingFactory.js            # Factory pattern for creating trackers
│       ├── PerformanceObserver.js      # Observer pattern for metrics
│       └── LoggingStrategy.js          # Strategy pattern for logging
│
├── docs/                       # Documentation
│   ├── INDEX.md                    # Documentation navigation hub
│   ├── QUICK_START.md              # 5-minute getting started guide
│   ├── README.md                   # Full API documentation
│   ├── DESIGN_PATTERNS.md          # Design patterns explanation
│   ├── TESTING.md                  # Testing guide
│   ├── PROJECT_STRUCTURE.md        # This file
│   └── (Other structure docs)
│
├── services/                   # Sample Service Implementations
│   ├── index.js                    # Service exports
│   ├── bff-app.js                  # Complete BFF application example
│   ├── UserService.js              # Sample user service client
│   ├── OrderService.js             # Sample order service client
│   └── PaymentService.js           # Sample payment service client
│
├── __tests__/                  # Test Suite
│   ├── ResponseTimeTracker.test.js    # Unit tests for middleware
│   ├── ServiceTimingTracker.test.js   # Unit tests for service tracker
│   ├── TimingLogger.test.js           # Unit tests for logger
│   └── integration.test.js            # Integration tests
│
└── scripts/                    # Utility Scripts
    ├── validate-structure.js       # Validates project structure
    └── show-structure.js           # Displays project structure
```

## File Descriptions

### Core Files

- **index.js**: Main entry point that re-exports all public APIs from src/
- **src/index.js**: Re-exports ResponseTimeTracker, ServiceTimingTracker, and TimingLogger
- **src/ResponseTimeTracker.js**: Express middleware that tracks total BFF response time
- **src/ServiceTimingTracker.js**: Tracks individual downstream service call durations
- **src/TimingLogger.js**: Provides structured logging capabilities

### Design Pattern Implementations

- **TimingFactory.js**: Factory pattern - creates trackers with preset configurations
- **PerformanceObserver.js**: Observer pattern - monitors and reacts to performance events
- **LoggingStrategy.js**: Strategy pattern - different logging strategies (Console, JSON, Silent, etc.)

### Sample Services

- **bff-app.js**: Full BFF application with user, order, and payment integration
- **UserService.js**: HTTP client for user microservice
- **OrderService.js**: HTTP client for order microservice
- **PaymentService.js**: HTTP client for payment microservice

### Documentation

- **README.md**: Complete API documentation
- **QUICK_START.md**: Get started in 5 minutes
- **DESIGN_PATTERNS.md**: Detailed explanation of design patterns
- **TESTING.md**: How to run and write tests
- **USAGE_EXAMPLES.js**: 10+ practical examples

### Tests

- **ResponseTimeTracker.test.js**: Tests for middleware functionality
- **ServiceTimingTracker.test.js**: Tests for service tracking
- **TimingLogger.test.js**: Tests for logging
- **integration.test.js**: End-to-end tests

## Usage Flow

```
Request → ResponseTimeTracker Middleware
             ↓
          Route Handler
             ↓
    ServiceTimingTracker.track()
             ↓
    Downstream Service Call
             ↓
    Record timing in req.timings
             ↓
    Response with headers + logs
```

## Quick Commands

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run example
npm run example

# Run BFF application
npm start

# Watch mode for development
npm run start:dev
```
