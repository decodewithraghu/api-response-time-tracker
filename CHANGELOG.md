# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-14

### Added
- Initial release of API Response Time Tracker
- ResponseTimeTracker middleware for Express applications
- ServiceTimingTracker for tracking downstream service calls
- TimingLogger for structured logging
- RestApiService for making tracked HTTP requests
- Support for nested service call tracking with parent-child relationships
- Automatic response time headers (X-Response-Time, X-Service-Times)
- Error tracking with `_error` suffix for failed service calls
- Design patterns implementation (Factory, Observer, Strategy, Singleton)
- Comprehensive test suite with 100% coverage
- Full documentation in docs/ folder
- Working examples for BFF architecture
- **Minified distribution files** in dist/ directory (46% size reduction)
- Automated build process with terser minification
- Both source and minified versions included in npm package

### Features
- Zero external dependencies in core modules
- Express middleware integration
- Response time tracking with high-resolution timers
- Service timing with nested call chain support
- Configurable logging with multiple log levels
- Performance warning thresholds
- Structured JSON logging
- TypeScript-style JSDoc comments

[1.0.0]: https://github.com/decodewithraghu/api-response-time-tracker/releases/tag/v1.0.0
