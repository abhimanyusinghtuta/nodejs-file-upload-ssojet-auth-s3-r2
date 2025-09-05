// Jest setup file
require('dotenv').config({ path: '.env.test' });

// Mock AWS SDK to prevent actual API calls during tests
jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({
    send: jest.fn().mockResolvedValue({})
  })),
  PutObjectCommand: jest.fn(),
  GetObjectCommand: jest.fn(),
  DeleteObjectCommand: jest.fn()
}));

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn().mockResolvedValue('https://signed-url.example.com')
}));

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.AWS_ACCESS_KEY_ID = 'test-access-key';
process.env.AWS_SECRET_ACCESS_KEY = 'test-secret-key';
process.env.AWS_REGION = 'us-east-1';
process.env.AWS_S3_BUCKET = 'test-bucket';
process.env.CLOUDFLARE_R2_ACCOUNT_ID = 'test-account-id';
process.env.CLOUDFLARE_R2_ACCESS_KEY_ID = 'test-r2-access-key';
process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY = 'test-r2-secret-key';
process.env.CLOUDFLARE_R2_BUCKET = 'test-r2-bucket';
process.env.CLOUDFLARE_R2_ENDPOINT = 'https://test.r2.cloudflarestorage.com';
process.env.MAX_FILE_SIZE = '10485760';
process.env.ALLOWED_FILE_TYPES = 'image/jpeg,image/png,image/gif,text/plain';
