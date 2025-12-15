/**
 * Unit Tests for TimingLogger
 */

const { TimingLogger } = require('../index');

describe('TimingLogger', () => {
  let logger;
  let mockLogger;
  let req;
  let res;

  beforeEach(() => {
    mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      log: jest.fn()
    };

    logger = new TimingLogger(mockLogger);

    req = {
      method: 'GET',
      path: '/api/test',
      url: '/api/test',
      originalUrl: '/api/test',
      headers: {
        'user-agent': 'jest-test',
        'x-request-id': '12345',
        'x-correlation-id': 'abc-123'
      },
      timings: { services: {} }
    };

    res = {
      statusCode: 200
    };
  });

  describe('logRequest()', () => {
    test('should log incoming request with correct structure', () => {
      logger.logRequest(req);

      expect(mockLogger.info).toHaveBeenCalledWith(
        'Incoming Request',
        expect.objectContaining({
          method: 'GET',
          path: '/api/test',
          url: '/api/test',
          headers: expect.objectContaining({
            'user-agent': 'jest-test',
            'x-request-id': '12345'
          })
        })
      );
    });

    test('should include additional data', () => {
      logger.logRequest(req, { userId: '123', custom: 'data' });

      expect(mockLogger.info).toHaveBeenCalledWith(
        'Incoming Request',
        expect.objectContaining({
          userId: '123',
          custom: 'data'
        })
      );
    });
  });

  describe('logResponse()', () => {
    test('should log successful response', () => {
      const serviceTimings = { userService: 100, orderService: 150 };
      
      logger.logResponse(req, res, 300, serviceTimings);

      expect(mockLogger.info).toHaveBeenCalledWith(
        'API Response',
        expect.objectContaining({
          method: 'GET',
          path: '/api/test',
          statusCode: 200,
          timings: expect.objectContaining({
            bffResponseTime: '300.00ms',
            totalServiceTime: '250.00ms',
            services: {
              userService: '100.00ms',
              orderService: '150.00ms'
            }
          })
        })
      );
    });

    test('should use warn level for 4xx errors', () => {
      res.statusCode = 404;
      
      logger.logResponse(req, res, 100, {});

      expect(mockLogger.warn).toHaveBeenCalled();
    });

    test('should use error level for 5xx errors', () => {
      res.statusCode = 500;
      
      logger.logResponse(req, res, 100, {});

      expect(mockLogger.error).toHaveBeenCalled();
    });

    test('should use warn level for slow responses', () => {
      logger.logResponse(req, res, 2500, {});

      expect(mockLogger.warn).toHaveBeenCalled();
    });
  });

  describe('logServiceCall()', () => {
    test('should log successful service call', () => {
      logger.logServiceCall('userService', 150.5, true);

      expect(mockLogger.info).toHaveBeenCalledWith(
        'Service Call: userService',
        expect.objectContaining({
          service: 'userService',
          duration: '150.50ms',
          success: true
        })
      );
    });

    test('should log failed service call', () => {
      const error = new Error('Service failed');
      error.code = 'ECONNREFUSED';
      
      logger.logServiceCall('userService', 100, false, error);

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Service Call: userService',
        expect.objectContaining({
          service: 'userService',
          success: false,
          error: expect.objectContaining({
            message: 'Service failed',
            code: 'ECONNREFUSED'
          })
        })
      );
    });
  });

  describe('logPerformanceWarning()', () => {
    test('should log warning when threshold exceeded', () => {
      logger.logPerformanceWarning(req, 1500, 1000);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Performance Warning',
        expect.objectContaining({
          bffResponseTime: '1500.00ms',
          threshold: '1000ms',
          message: expect.stringContaining('exceeded 1000ms threshold')
        })
      );
    });

    test('should not log warning when threshold not exceeded', () => {
      logger.logPerformanceWarning(req, 500, 1000);

      expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    test('should include service timings in warning', () => {
      req.timings.services = { userService: 800, orderService: 700 };
      
      logger.logPerformanceWarning(req, 1500, 1000);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Performance Warning',
        expect.objectContaining({
          serviceTimings: {
            userService: '800.00ms',
            orderService: '700.00ms'
          }
        })
      );
    });
  });

  describe('_determineLogLevel()', () => {
    test('should return error for 5xx status codes', () => {
      expect(logger._determineLogLevel(100, 500)).toBe('error');
      expect(logger._determineLogLevel(100, 503)).toBe('error');
    });

    test('should return warn for 4xx status codes', () => {
      expect(logger._determineLogLevel(100, 400)).toBe('warn');
      expect(logger._determineLogLevel(100, 404)).toBe('warn');
    });

    test('should return warn for slow responses', () => {
      expect(logger._determineLogLevel(2500, 200)).toBe('warn');
    });

    test('should return info for normal responses', () => {
      expect(logger._determineLogLevel(500, 200)).toBe('info');
    });
  });

  describe('createStructuredLog()', () => {
    test('should create structured log object', () => {
      const serviceTimings = { userService: 100, orderService: 150 };
      
      const log = logger.createStructuredLog(req, res, 300, serviceTimings);

      expect(log).toMatchObject({
        level: 'info',
        message: 'API Request Completed',
        request: expect.objectContaining({
          method: 'GET',
          path: '/api/test'
        }),
        response: expect.objectContaining({
          statusCode: 200,
          bffResponseTime: 300,
          totalServiceTime: 250
        }),
        services: serviceTimings,
        performance: expect.objectContaining({
          slow: false,
          veryFast: false
        })
      });
    });

    test('should mark fast responses', () => {
      const log = logger.createStructuredLog(req, res, 50, {});

      expect(log.performance.veryFast).toBe(true);
    });

    test('should mark slow responses', () => {
      const log = logger.createStructuredLog(req, res, 1500, {});

      expect(log.performance.slow).toBe(true);
    });
  });
});
