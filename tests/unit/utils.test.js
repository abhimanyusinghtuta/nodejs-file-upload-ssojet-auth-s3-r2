const FileUtils = require('../../src/utils/fileUtils');
const { ResponseUtil } = require('../../src/utils/response');

describe('FileUtils', () => {
  describe('generateUniqueFilename', () => {
    test('should generate unique filename with original extension', () => {
      const originalName = 'test-file.jpg';
      const uniqueName = FileUtils.generateUniqueFilename(originalName);
      
      expect(uniqueName).toMatch(/test-file-\d+-[a-f0-9-]+\.jpg$/);
      expect(uniqueName).not.toBe(originalName);
    });

    test('should handle files without extensions', () => {
      const originalName = 'README';
      const uniqueName = FileUtils.generateUniqueFilename(originalName);
      
      expect(uniqueName).toMatch(/readme-\d+-[a-f0-9-]+$/);
    });
  });

  describe('validateFileSize', () => {
    test('should validate file size within limit', () => {
      const isValid = FileUtils.validateFileSize(1024, 2048);
      expect(isValid).toBe(true);
    });

    test('should reject file size exceeding limit', () => {
      const isValid = FileUtils.validateFileSize(2048, 1024);
      expect(isValid).toBe(false);
    });
  });

  describe('validateFileType', () => {
    test('should validate allowed file types', () => {
      const allowedTypes = ['image/jpeg', 'image/png'];
      const isValid = FileUtils.validateFileType('image/jpeg', allowedTypes);
      expect(isValid).toBe(true);
    });

    test('should reject disallowed file types', () => {
      const allowedTypes = ['image/jpeg', 'image/png'];
      const isValid = FileUtils.validateFileType('application/exe', allowedTypes);
      expect(isValid).toBe(false);
    });
  });

  describe('formatFileSize', () => {
    test('should format bytes correctly', () => {
      expect(FileUtils.formatFileSize(0)).toBe('0 Bytes');
      expect(FileUtils.formatFileSize(1024)).toBe('1 KB');
      expect(FileUtils.formatFileSize(1048576)).toBe('1 MB');
      expect(FileUtils.formatFileSize(1073741824)).toBe('1 GB');
    });
  });

  describe('file type detection', () => {
    test('should detect image files', () => {
      expect(FileUtils.isImageFile('image/jpeg')).toBe(true);
      expect(FileUtils.isImageFile('image/png')).toBe(true);
      expect(FileUtils.isImageFile('application/pdf')).toBe(false);
    });

    test('should detect PDF files', () => {
      expect(FileUtils.isPdfFile('application/pdf')).toBe(true);
      expect(FileUtils.isPdfFile('image/jpeg')).toBe(false);
    });

    test('should detect text files', () => {
      expect(FileUtils.isTextFile('text/plain')).toBe(true);
      expect(FileUtils.isTextFile('text/html')).toBe(true);
      expect(FileUtils.isTextFile('image/jpeg')).toBe(false);
    });
  });
});

describe('ResponseUtil', () => {
  let mockRes;

  beforeEach(() => {
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe('success', () => {
    test('should send success response', () => {
      const data = { test: 'data' };
      ResponseUtil.success(mockRes, data, 'Test message', 200);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Test message',
        data,
        timestamp: expect.any(String)
      });
    });
  });

  describe('error', () => {
    test('should send error response', () => {
      ResponseUtil.error(mockRes, 'Test error', 400);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Test error',
        timestamp: expect.any(String)
      });
    });

    test('should include errors in response', () => {
      const errors = [{ field: 'test', message: 'Test error' }];
      ResponseUtil.error(mockRes, 'Validation failed', 400, errors);

      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Validation failed',
        errors,
        timestamp: expect.any(String)
      });
    });
  });

  describe('convenience methods', () => {
    test('should send bad request response', () => {
      ResponseUtil.badRequest(mockRes, 'Bad request');
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    test('should send not found response', () => {
      ResponseUtil.notFound(mockRes, 'Not found');
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    test('should send payload too large response', () => {
      ResponseUtil.payloadTooLarge(mockRes, 'File too large');
      expect(mockRes.status).toHaveBeenCalledWith(413);
    });

    test('should send server error response', () => {
      ResponseUtil.serverError(mockRes, 'Server error');
      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});
