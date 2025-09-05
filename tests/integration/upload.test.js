const request = require('supertest');
const path = require('path');
const fs = require('fs');
const app = require('../../src/server');

describe('File Upload API', () => {
  describe('POST /api/upload', () => {
    test('should upload a file successfully', async () => {
      // Create a test file buffer
      const testFileContent = Buffer.from('test file content');
      
      const response = await request(app)
        .post('/api/upload')
        .attach('file', testFileContent, 'test.txt')
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('File uploaded successfully');
      expect(response.body.data).toHaveProperty('url');
      expect(response.body.data).toHaveProperty('filename');
      expect(response.body.data).toHaveProperty('originalName', 'test.txt');
      expect(response.body.data).toHaveProperty('provider');
    });

    test('should reject upload without file', async () => {
      const response = await request(app)
        .post('/api/upload')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('No file uploaded');
    });

    test('should reject unsupported file type', async () => {
      const testFileContent = Buffer.from('test file content');
      
      const response = await request(app)
        .post('/api/upload')
        .attach('file', testFileContent, 'test.exe')
        .set('Content-Type', 'application/x-executable')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should use specified provider', async () => {
      const testFileContent = Buffer.from('test file content');
      
      const response = await request(app)
        .post('/api/upload?provider=aws-s3')
        .attach('file', testFileContent, 'test.txt')
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.provider).toBe('aws-s3');
    });
  });

  describe('GET /api/providers', () => {
    test('should return available providers', async () => {
      const response = await request(app)
        .get('/api/providers')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('available');
      expect(response.body.data).toHaveProperty('default');
      expect(response.body.data).toHaveProperty('supported');
      expect(Array.isArray(response.body.data.available)).toBe(true);
      expect(Array.isArray(response.body.data.supported)).toBe(true);
    });
  });

  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('version');
    });
  });

  describe('Error handling', () => {
    test('should handle 404 routes', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Route not found');
    });
  });
});
