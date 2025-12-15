/**
 * Integration Tests
 */

const express = require('express');
const request = require('supertest');
const { ResponseTimeTracker, ServiceTimingTracker } = require('../index');

describe('Integration Tests', () => {
  let app;
  let mockLogger;

  beforeEach(() => {
    app = express();
    
    mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn()
    };

    const tracker = new ResponseTimeTracker({
      logger: mockLogger,
      headerName: 'X-Response-Time',
      includeDownstreamTimes: true
    });

    app.use(tracker.middleware());
    app.use(express.json());
  });

  describe('Complete Request Flow', () => {
    test('should track single service call', async () => {
      app.get('/test', async (req, res) => {
        const data = await ServiceTimingTracker.track(
          req,
          'testService',
          () => Promise.resolve({ result: 'success' })
        );
        res.json(data);
      });

      const response = await request(app).get('/test');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ result: 'success' });
      expect(response.headers['x-response-time']).toMatch(/^\d+\.\d{2}ms$/);
      expect(response.headers['x-service-times']).toContain('testService=');
    });

    test('should track multiple sequential service calls', async () => {
      app.get('/sequential', async (req, res) => {
        await ServiceTimingTracker.track(
          req,
          'service1',
          () => new Promise(resolve => setTimeout(() => resolve({ data: '1' }), 50))
        );
        
        await ServiceTimingTracker.track(
          req,
          'service2',
          () => new Promise(resolve => setTimeout(() => resolve({ data: '2' }), 50))
        );

        res.json({ status: 'ok' });
      });

      const response = await request(app).get('/sequential');

      expect(response.status).toBe(200);
      expect(response.headers['x-service-times']).toContain('service1=');
      expect(response.headers['x-service-times']).toContain('service2=');
    });

    test('should track parallel service calls', async () => {
      app.get('/parallel', async (req, res) => {
        await ServiceTimingTracker.trackParallel(req, [
          {
            name: 'service1',
            call: () => new Promise(resolve => setTimeout(() => resolve({ data: '1' }), 30))
          },
          {
            name: 'service2',
            call: () => new Promise(resolve => setTimeout(() => resolve({ data: '2' }), 30))
          }
        ]);

        res.json({ status: 'ok' });
      });

      const response = await request(app).get('/parallel');

      expect(response.status).toBe(200);
      expect(response.headers['x-service-times']).toContain('service1=');
      expect(response.headers['x-service-times']).toContain('service2=');
    });

    test('should handle errors gracefully', async () => {
      app.get('/error', async (req, res) => {
        try {
          await ServiceTimingTracker.track(
            req,
            'errorService',
            () => Promise.reject(new Error('Service failed'))
          );
        } catch (error) {
          res.status(500).json({ error: error.message });
        }
      });

      const response = await request(app).get('/error');

      expect(response.status).toBe(500);
      expect(response.headers['x-response-time']).toBeDefined();
      expect(response.headers['x-service-times']).toContain('errorService_error=');
    });
  });

  describe('Logger Integration', () => {
    test('should log request completion', async () => {
      app.get('/log-test', (req, res) => {
        res.json({ test: 'ok' });
      });

      await request(app).get('/log-test');

      expect(mockLogger.info).toHaveBeenCalledWith(
        'API Response Time',
        expect.objectContaining({
          method: 'GET',
          path: '/log-test',
          statusCode: 200
        })
      );
    });
  });
});
