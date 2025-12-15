# Folder Structure

```
c:\projects\js\benchmarking\
│
├── 📄 Core Module Files (Root Directory)
│   ├── index.js                          # Main entry point - exports all modules
│   ├── ResponseTimeTracker.js            # Express middleware for BFF timing
│   ├── ServiceTimingTracker.js           # Utility for tracking service calls
│   └── TimingLogger.js                   # Structured logging utility
│
├── 📋 Configuration Files
│   └── package.json                      # Dependencies, scripts, Jest config
│
├── 📚 Documentation Files
│   ├── README.md                         # Complete API documentation
│   ├── QUICK_START.md                    # 5-minute getting started guide
│   ├── DESIGN_PATTERNS.md                # Design patterns explanation
│   ├── TESTING.md                        # Testing guide
│   ├── PROJECT_STRUCTURE.md              # Project structure overview
│   └── FOLDER_STRUCTURE.md               # This file
│
├── 💡 Examples
│   ├── example.js                        # Basic example with mock services
│   └── USAGE_EXAMPLES.js                 # 10+ practical usage examples
│
├── 🎨 patterns/                          # Design Pattern Implementations
│   ├── TimingFactory.js                  # Factory pattern for creating trackers
│   ├── PerformanceObserver.js            # Observer pattern for metrics
│   └── LoggingStrategy.js                # Strategy pattern for logging
│
├── 🔧 services/                          # Sample Service Implementations
│   ├── bff-app.js                        # Complete BFF application example
│   ├── UserService.js                    # Sample user service client
│   ├── OrderService.js                   # Sample order service client
│   └── PaymentService.js                 # Sample payment service client
│
└── 🧪 __tests__/                         # Test Files
    ├── ResponseTimeTracker.test.js       # Unit tests for middleware
    ├── ServiceTimingTracker.test.js      # Unit tests for service tracker
    ├── TimingLogger.test.js              # Unit tests for logger
    └── integration.test.js               # Integration tests
```

## Directory Purposes

### Root Directory (/)
Contains the **core module files** that users will import and use directly in their applications.

**Why these files are here:**
- Easy to import: `require('./ResponseTimeTracker')`
- Standard Node.js convention for main module files
- Quick access to primary APIs

### patterns/
Contains **design pattern implementations** that provide advanced functionality.

**Why separated:**
- Optional advanced features
- Clear separation of concerns
- Users can choose which patterns to use
- Import: `require('./patterns/TimingFactory')`

### services/
Contains **sample implementations** showing real-world usage.

**Why separated:**
- Example code, not part of the core library
- Complete working applications for reference
- Can be copied and modified for your use case
- Run: `node services/bff-app.js`

### __tests__/
Contains **all test files** using Jest testing framework.

**Why separated:**
- Standard Jest convention
- Keeps tests out of production builds
- Easy to exclude from npm package
- Run: `npm test`

## Import Paths

Based on this structure, here's how to import modules:

```javascript
// Core modules (from root)
const { ResponseTimeTracker, ServiceTimingTracker } = require('./index');
const ResponseTimeTracker = require('./ResponseTimeTracker');

// Design patterns (from patterns/)
const TimingFactory = require('./patterns/TimingFactory');
const PerformanceObserver = require('./patterns/PerformanceObserver');
const { LoggingStrategy } = require('./patterns/LoggingStrategy');

// Services (from services/) - for reference/examples only
const UserService = require('./services/UserService');
```

## File Count by Directory

| Directory | Files | Purpose |
|-----------|-------|---------|
| `/` (root) | 11 files | Core modules + documentation |
| `/patterns` | 3 files | Design pattern implementations |
| `/services` | 4 files | Sample service implementations |
| `/__tests__` | 4 files | Test suites |
| **Total** | **22 files** | Complete module |

## Files by Type

### JavaScript Files (11)
- Core: 3 files (ResponseTimeTracker, ServiceTimingTracker, TimingLogger)
- Patterns: 3 files (TimingFactory, PerformanceObserver, LoggingStrategy)
- Services: 4 files (bff-app, UserService, OrderService, PaymentService)
- Entry: 1 file (index.js)

### Test Files (4)
- All in `__tests__/` directory
- Use `.test.js` naming convention

### Documentation Files (6)
- README.md - Main documentation
- QUICK_START.md - Getting started
- DESIGN_PATTERNS.md - Pattern explanations
- TESTING.md - Test guide
- PROJECT_STRUCTURE.md - Structure overview
- FOLDER_STRUCTURE.md - This file

### Configuration Files (1)
- package.json - NPM configuration

### Example Files (2)
- example.js - Basic example
- USAGE_EXAMPLES.js - Multiple examples

## NPM Package Structure

When published to npm, the package structure would be:

```
api-response-time-tracker/
├── index.js                    # Main entry
├── ResponseTimeTracker.js      # Core
├── ServiceTimingTracker.js     # Core
├── TimingLogger.js             # Core
├── patterns/                   # Optional patterns
├── services/                   # Examples (exclude from package)
├── __tests__/                  # Tests (exclude from package)
└── README.md                   # Docs
```

`.npmignore` should exclude:
- __tests__/
- services/
- example.js
- TESTING.md
- *.test.js

## Navigating the Project

**Want to use the module?**
→ Start with `index.js` and `QUICK_START.md`

**Want to see examples?**
→ Check `example.js` and `services/bff-app.js`

**Want to understand patterns?**
→ Read `DESIGN_PATTERNS.md` and explore `patterns/`

**Want to run tests?**
→ See `TESTING.md` and `__tests__/`

**Want to integrate in your service?**
→ Follow `USAGE_EXAMPLES.js`
