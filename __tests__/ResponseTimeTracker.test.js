/**
 * Unit Tests for ResponseTimeTracker
 */

const { ResponseTimeTracker } = require('../index');

describe('ResponseTimeTracker', () => {
  let tracker;
  let mockLogger;
  let req;
  let res;
  let next;

  beforeEach(() => {
    // Mock logger
    mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      log: jest.fn()
    };

    // Create tracker instance
    tracker = new ResponseTimeTracker({
      logger: mockLogger,
      headerName: 'X-Response-Time',
      includeDownstreamTimes: true,
      logLevel: 'info'
    });

    // Mock Express request, response, and next
    req = {
      method: 'GET',
      path: '/api/test',
      url: '/api/test',
      originalUrl: '/api/test',
      timings: { services: {} }
    };

    res = {
      set: jest.fn(),
      send: jest.fn(function(data) {
        this.statusCode = 200;
        return this;
      }),
      statusCode: 200
    };

    next = jest.fn();
  });

  describe('middleware()', () => {
    test('should return a middleware function', () => {
      const middleware = tracker.middleware();
      expect(typeof middleware).toBe('function');
      expect(middleware.length).toBe(3); // req, res, next
    });

    test('should initialize timings on request', () => {
      const middleware = tracker.middleware();
      middleware(req, res, next);

      expect(req.timings).toBeDefined();
      expect(req.timings.bffStart).toBeDefined();
      expect(req.timings.services).toBeDefined();
      expect(next).toHaveBeenCalled();
    });

    test('should attach response time header when response is sent', (done) => {
      const middleware = tracker.middleware();
      middleware(req, res, next);

      setTimeout(() => {
        res.send({ data: 'test' });

        expect(res.set).toHaveBeenCalledWith(
          'X-Response-Time',
          expect.stringMatching(/^\d+\.\d{2}ms$/)
        );
        done();
      }, 10);
    });

    test('should include service timings in headers when enabled', (done) => {
      const middleware = tracker.middleware();
      middleware(req, res, next);

      req.timings.services = {
        userService: 100.5,
        orderService: 200.3
      };

      setTimeout(() => {
        res.send({ data: 'test' });

        expect(res.set).toHaveBeenCalledWith(
          'X-Service-Times',
          expect.stringContaining('userService=100.50ms')
        );
        expect(res.set).toHaveBeenCalledWith(
          'X-Service-Times',
          expect.stringContaining('orderService=200.30ms')
        );
        done();
      }, 10);
    });

    test('should log timing information', (done) => {
      const middleware = tracker.middleware();
      middleware(req, res, next);

      setTimeout(() => {
        res.send({ data: 'test' });

        expect(mockLogger.info).toHaveBeenCalledWith(
          'API Response Time',
          expect.objectContaining({
            method: 'GET',
            path: '/api/test',
            bffResponseTime: expect.stringMatching(/^\d+\.\d{2}ms$/)
          })
        );
        done();
      }, 10);
    });
  });

  describe('_logTimings()', () => {
    test('should log with correct structure', () => {
      req.res = { statusCode: 200 };
      req.timings.services = { userService: 150.5 };

      tracker._logTimings(req, 250.75);

      expect(mockLogger.info).toHaveBeenCalledWith(
        'API Response Time',
        expect.objectContaining({
          method: 'GET',
          path: '/api/test',
          bffResponseTime: '250.75ms',
          statusCode: 200,
          serviceTimings: {
            userService: '150.50ms'
          },
          totalServiceTime: '150.50ms'
        })
      );
    });

    test('should calculate total service time correctly', () => {
      req.res = { statusCode: 200 };
      req.timings.services = {
        service1: 100,
        service2: 200,
        service3: 150
      };

      tracker._logTimings(req, 500);

      const logCall = mockLogger.info.mock.calls[0][1];
      expect(logCall.totalServiceTime).toBe('450.00ms');
    });
  });

  describe('Custom Configuration', () => {
    test('should use custom header name', (done) => {
      const customTracker = new ResponseTimeTracker({
        logger: mockLogger,
        headerName: 'X-Custom-Time'
      });

      const middleware = customTracker.middleware();
      middleware(req, res, next);

      setTimeout(() => {
        res.send({ data: 'test' });

        expect(res.set).toHaveBeenCalledWith(
          'X-Custom-Time',
          expect.stringMatching(/^\d+\.\d{2}ms$/)
        );
        done();
      }, 10);
    });

    test('should not include downstream times when disabled', (done) => {
      const customTracker = new ResponseTimeTracker({
        logger: mockLogger,
        includeDownstreamTimes: false
      });

      const middleware = customTracker.middleware();
      middleware(req, res, next);

      req.timings.services = { userService: 100 };

      setTimeout(() => {
        res.send({ data: 'test' });

        expect(res.set).not.toHaveBeenCalledWith(
          'X-Service-Times',
          expect.anything()
        );
        done();
      }, 10);
    });
  });
});
