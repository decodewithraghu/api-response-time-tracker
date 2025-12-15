/**
 * Unit Tests for ServiceTimingTracker
 */

const { ServiceTimingTracker } = require('../index');

describe('ServiceTimingTracker', () => {
  let req;

  beforeEach(() => {
    req = {
      timings: {
        services: {}
      }
    };
  });

  describe('track()', () => {
    test('should track successful service call', async () => {
      const mockServiceCall = jest.fn().mockResolvedValue({ data: 'test' });
      
      const result = await ServiceTimingTracker.track(req, 'testService', mockServiceCall);

      expect(result).toEqual({ data: 'test' });
      expect(mockServiceCall).toHaveBeenCalled();
      expect(req.timings.services.testService).toBeDefined();
      
      // Handle both new object format and old number format
      const timing = req.timings.services.testService;
      const duration = typeof timing === 'object' ? timing.duration_ms : timing;
      expect(typeof duration).toBe('number');
      expect(duration).toBeGreaterThan(0);
    });

    test('should track service call with delay', async () => {
      const mockServiceCall = jest.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({ data: 'test' }), 100))
      );

      const result = await ServiceTimingTracker.track(req, 'slowService', mockServiceCall);

      expect(result).toEqual({ data: 'test' });
      const timing = req.timings.services.slowService;
      const duration = typeof timing === 'object' ? timing.duration_ms : timing;
      expect(duration).toBeGreaterThanOrEqual(90); // ~100ms with some tolerance
    });

    test('should track failed service call', async () => {
      const mockError = new Error('Service failed');
      const mockServiceCall = jest.fn().mockRejectedValue(mockError);

      await expect(
        ServiceTimingTracker.track(req, 'failedService', mockServiceCall)
      ).rejects.toThrow('Service failed');

      // New format uses regular service name with error status
      const timing = req.timings.services.failedService;
      expect(timing).toBeDefined();
      expect(timing.status).toBe('error');
      expect(timing.error).toBe('Service failed');
    });

    test('should initialize timings if not present', async () => {
      const reqWithoutTimings = {};
      const mockServiceCall = jest.fn().mockResolvedValue({ data: 'test' });

      await ServiceTimingTracker.track(reqWithoutTimings, 'testService', mockServiceCall);

      expect(reqWithoutTimings.timings).toBeDefined();
      expect(reqWithoutTimings.timings.services).toBeDefined();
      expect(reqWithoutTimings.timings.services.testService).toBeDefined();
    });
  });

  describe('trackParallel()', () => {
    test('should track multiple parallel service calls', async () => {
      const serviceCalls = [
        {
          name: 'service1',
          call: jest.fn().mockResolvedValue({ data: 'test1' })
        },
        {
          name: 'service2',
          call: jest.fn().mockResolvedValue({ data: 'test2' })
        },
        {
          name: 'service3',
          call: jest.fn().mockResolvedValue({ data: 'test3' })
        }
      ];

      const results = await ServiceTimingTracker.trackParallel(req, serviceCalls);

      expect(results).toHaveLength(3);
      expect(results[0].status).toBe('fulfilled');
      expect(results[1].status).toBe('fulfilled');
      expect(results[2].status).toBe('fulfilled');
      
      expect(req.timings.services.service1).toBeDefined();
      expect(req.timings.services.service2).toBeDefined();
      expect(req.timings.services.service3).toBeDefined();
    });

    test('should handle mixed success and failure', async () => {
      const serviceCalls = [
        {
          name: 'successService',
          call: jest.fn().mockResolvedValue({ data: 'success' })
        },
        {
          name: 'failService',
          call: jest.fn().mockRejectedValue(new Error('Failed'))
        }
      ];

      const results = await ServiceTimingTracker.trackParallel(req, serviceCalls);

      expect(results[0].status).toBe('fulfilled');
      expect(results[1].status).toBe('rejected');
      
      expect(req.timings.services.successService).toBeDefined();
      // New format: error is stored with regular name and status='error'
      expect(req.timings.services.failService).toBeDefined();
      expect(req.timings.services.failService.status).toBe('error');
    });
  });

  describe('createTracker()', () => {
    test('should create a reusable tracker function', async () => {
      const tracker = ServiceTimingTracker.createTracker(req, 'myService');
      
      expect(typeof tracker).toBe('function');
      
      const mockServiceCall = jest.fn().mockResolvedValue({ data: 'test' });
      const result = await tracker(mockServiceCall);

      expect(result).toEqual({ data: 'test' });
      expect(req.timings.services.myService).toBeDefined();
    });
  });

  describe('getTimings()', () => {
    test('should return all service timings', () => {
      req.timings.services = {
        service1: 100,
        service2: 200,
        service3: 150
      };

      const timings = ServiceTimingTracker.getTimings(req);

      expect(timings).toEqual({
        service1: 100,
        service2: 200,
        service3: 150
      });
    });

    test('should return empty object if no timings', () => {
      const reqWithoutTimings = {};
      const timings = ServiceTimingTracker.getTimings(reqWithoutTimings);

      expect(timings).toEqual({});
    });
  });

  describe('getTotalServiceTime()', () => {
    test('should calculate total service time', () => {
      req.timings.services = {
        service1: 100.5,
        service2: 200.3,
        service3: 150.7
      };

      const total = ServiceTimingTracker.getTotalServiceTime(req);

      expect(total).toBeCloseTo(451.5, 1);
    });

    test('should return 0 if no timings', () => {
      const reqWithoutTimings = {};
      const total = ServiceTimingTracker.getTotalServiceTime(reqWithoutTimings);

      expect(total).toBe(0);
    });
  });
});
