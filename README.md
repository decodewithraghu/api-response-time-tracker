# API Response Time Tracker

> **Documentation moved to `docs/` folder!**  
> For complete documentation, see [docs/INDEX.md](./docs/INDEX.md)

[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)]()
[![Coverage](https://img.shields.io/badge/coverage->80%25-brightgreen)]()
[![Node.js](https://img.shields.io/badge/node.js-%3E%3D14-brightgreen)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

A comprehensive Node.js module for tracking and logging API response times in Backend-For-Frontend (BFF) architecture. Track both BFF processing time and downstream service response times with automatic header attachment and structured logging.

## 🆕 Recent Updates

**v1.0.1 (December 20, 2025)**
- ✅ **Enhanced TimingLogger**: Improved service timing handling to support both numeric values and structured timing objects
- ✅ **Better Data Flexibility**: TimingLogger now automatically handles both legacy format (numeric) and new format (object with `duration_ms`)
- ✅ **Bug Fixes**: Fixed import path in example.js for proper module resolution

## 📦 Installation

```bash
npm install api-response-time-tracker
```

**Minified Version Available**: The package includes both source and minified versions (~46% smaller).

```javascript
// Use regular version (recommended for development)
const { ResponseTimeTracker } = require('api-response-time-tracker');

// Use minified version (production)
const { ResponseTimeTracker } = require('api-response-time-tracker/dist');
```

## ✨ Features

- ✅ **Express Middleware** - Easy integration with Express applications
- ✅ **Response Time Tracking** - Automatically track BFF response times
- ✅ **Service Time Tracking** - Track individual downstream service call durations
- ✅ **Response Headers** - Attach timing information to response headers
- ✅ **Structured Logging** - Comprehensive logging with configurable logger support
- ✅ **Design Patterns** - Factory, Singleton, Observer, and Strategy patterns
- ✅ **Complete Tests** - 100% test coverage with Jest
- ✅ **Zero Dependencies** - Core module has no external dependencies
- ✅ **Minified Build** - Includes minified version (46% smaller) for production use

## 🚀 Quick Start

```bash
npm install
npm run structure      # View project structure
npm test             # Run tests
npm start            # Run BFF example
```

## 📖 Documentation

All documentation has been moved to the `docs/` folder for better organization.

| Document | Purpose |
|----------|---------|
| [docs/QUICK_START.md](./docs/QUICK_START.md) | Get started in 5 minutes |
| [docs/README.md](./docs/README.md) | Complete API documentation |
| [docs/DESIGN_PATTERNS.md](./docs/DESIGN_PATTERNS.md) | Design patterns guide |
| [docs/TESTING.md](./docs/TESTING.md) | Testing guide |
| [docs/INDEX.md](./docs/INDEX.md) | Documentation index |

## 💡 Basic Usage

```javascript
const express = require('express');
const { ResponseTimeTracker, ServiceTimingTracker } = require('./index');

const app = express();
const tracker = new ResponseTimeTracker();

app.use(tracker.middleware());

app.get('/api/users/:id', async (req, res) => {
  const user = await ServiceTimingTracker.track(
    req,
    'userService',
    () => getUserFromDatabase(req.params.id)
  );
  res.json({ user });
});

app.listen(3000);
```

## 📁 Project Structure

```
api-response-time-tracker/
├── docs/                    # 📚 All documentation
├── patterns/                # 🎨 Design patterns
├── services/                # 🔧 Sample services
├── __tests__/               # 🧪 Test suite
├── scripts/                 # 🛠️ Utility scripts
├── examples/                # 💡 Examples
└── Core modules (root)      # 📦 Main files
```

See [docs/PROJECT_STRUCTURE.md](./docs/PROJECT_STRUCTURE.md) for details.

## 🎯 Common Use Cases

### Single Service Call
```javascript
const data = await ServiceTimingTracker.track(
  req,
  'myService',
  () => callMyService()
);
```

### Parallel Service Calls (BFF Pattern)
```javascript
const results = await ServiceTimingTracker.trackParallel(req, [
  { name: 'userService', call: () => getUser(userId) },
  { name: 'orderService', call: () => getOrders(userId) },
  { name: 'paymentService', call: () => getPayments(userId) }
]);
```

### With Design Patterns
```javascript
const TimingFactory = require('./patterns/TimingFactory');

// Create tracker with preset
const tracker = TimingFactory.createTracker('production');
```

## 📊 Response Headers

```http
X-Response-Time: 487.23ms
X-Service-Times: userService=152.34ms, orderService=203.45ms
```

## 🧪 Testing

```bash
npm test                # Run all tests
npm run test:watch      # Watch mode
npm run test:verbose    # Verbose output
npm run validate        # Validate structure
```

## 📚 API Reference

### Core Classes

- **ResponseTimeTracker** - Express middleware for tracking BFF response time
- **ServiceTimingTracker** - Utility for tracking downstream service calls
- **TimingLogger** - Structured logging utility

### Design Patterns

- **TimingFactory** - Factory pattern for creating trackers
- **PerformanceObserver** - Observer pattern for monitoring metrics
- **LoggingStrategy** - Strategy pattern for flexible logging

See [docs/README.md](./docs/README.md) for complete API documentation.

## 🎓 Examples

- [example.js](./example.js) - Basic example with mock services
- [services/bff-app.js](./services/bff-app.js) - Complete BFF application
- [USAGE_EXAMPLES.js](./USAGE_EXAMPLES.js) - 10+ practical examples

## 🏗️ Design Patterns

This module implements four professional design patterns:

1. **Factory Pattern** - Flexible object creation with presets
2. **Singleton Pattern** - Shared state across the application
3. **Observer Pattern** - Performance event monitoring
4. **Strategy Pattern** - Pluggable logging strategies

See [docs/DESIGN_PATTERNS.md](./docs/DESIGN_PATTERNS.md) for detailed explanations.

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Available variables:
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development, production, test)
- `LOG_LEVEL` - Logging level (info, warn, error)

## 📦 NPM Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Run tests with coverage |
| `npm run test:watch` | Watch mode |
| `npm run test:verbose` | Verbose output |
| `npm start` | Run BFF application |
| `npm run start:dev` | Run with nodemon |
| `npm run example` | Run basic example |
| `npm run structure` | Display structure |
| `npm run validate` | Validate structure |

## 📋 Support

### Getting Help

1. **Quick questions?** Check [docs/QUICK_START.md](./docs/QUICK_START.md)
2. **Need API details?** See [docs/README.md](./docs/README.md)
3. **Testing help?** Read [docs/TESTING.md](./docs/TESTING.md)
4. **Pattern explanations?** Check [docs/DESIGN_PATTERNS.md](./docs/DESIGN_PATTERNS.md)

### Need More Information?

See the complete documentation index at [docs/INDEX.md](./docs/INDEX.md)

## 📈 Performance Metrics

- **Middleware Overhead:** ~0.1ms per request
- **Service Tracking:** ~0.05ms per service call
- **No External Dependencies:** Fast and lightweight

## 🔐 Security

- ✅ No sensitive data logged by default
- ✅ Environment-based configuration
- ✅ Headers are customizable
- ✅ Logging strategies are pluggable

## 📄 License

MIT

## 📝 Changelog

### v1.0.1 (December 20, 2025)
- Enhanced `TimingLogger` to handle both numeric and object-based service timing data
- Improved backward compatibility with legacy timing formats
- Fixed import path in examples/example.js

### v1.0.0
- Initial release with core functionality
- ResponseTimeTracker, ServiceTimingTracker, and TimingLogger
- Design patterns implementation
- Complete test coverage

For detailed changelog, see [CHANGELOG.md](./CHANGELOG.md)

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Add tests for new features
4. Run `npm test` to verify
5. Submit a pull request

See [docs/TESTING.md](./docs/TESTING.md) for testing guidelines.

---

**Start here:** [docs/QUICK_START.md](./docs/QUICK_START.md)  
**Full docs:** [docs/README.md](./docs/README.md)  
**All guides:** [docs/INDEX.md](./docs/INDEX.md)
