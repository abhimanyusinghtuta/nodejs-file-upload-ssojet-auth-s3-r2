const StorageProviderFactory = require('../../src/providers/storageProviderFactory');
const AWSS3Provider = require('../../src/providers/awsS3Provider');
const CloudflareR2Provider = require('../../src/providers/cloudflareR2Provider');

// Mock the config to avoid requiring actual credentials
jest.mock('../../src/config/storage', () => ({
  aws: {
    accessKeyId: 'test-access-key',
    secretAccessKey: 'test-secret-key',
    region: 'us-east-1',
    bucket: 'test-bucket'
  },
  cloudflare: {
    accountId: 'test-account-id',
    accessKeyId: 'test-access-key',
    secretAccessKey: 'test-secret-key',
    bucket: 'test-bucket',
    endpoint: 'https://test.r2.cloudflarestorage.com'
  }
}));

describe('Storage Providers', () => {
  describe('StorageProviderFactory', () => {
    test('should create AWS S3 provider', () => {
      const provider = StorageProviderFactory.createProvider('aws-s3');
      expect(provider).toBeInstanceOf(AWSS3Provider);
    });

    test('should create Cloudflare R2 provider', () => {
      const provider = StorageProviderFactory.createProvider('cloudflare-r2');
      expect(provider).toBeInstanceOf(CloudflareR2Provider);
    });

    test('should throw error for unsupported provider', () => {
      expect(() => {
        StorageProviderFactory.createProvider('unsupported');
      }).toThrow('Unsupported storage provider: unsupported');
    });

    test('should return available providers', () => {
      const providers = StorageProviderFactory.getAvailableProviders();
      expect(Array.isArray(providers)).toBe(true);
    });
  });

  describe('AWSS3Provider', () => {
    let provider;

    beforeEach(() => {
      provider = new AWSS3Provider();
    });

    test('should validate configuration', () => {
      expect(() => provider.validateConfig()).not.toThrow();
    });

    test('should have required methods', () => {
      expect(typeof provider.uploadFile).toBe('function');
      expect(typeof provider.getSignedUrl).toBe('function');
      expect(typeof provider.deleteFile).toBe('function');
      expect(typeof provider.validateConfig).toBe('function');
    });
  });

  describe('CloudflareR2Provider', () => {
    let provider;

    beforeEach(() => {
      provider = new CloudflareR2Provider();
    });

    test('should validate configuration', () => {
      expect(() => provider.validateConfig()).not.toThrow();
    });

    test('should have required methods', () => {
      expect(typeof provider.uploadFile).toBe('function');
      expect(typeof provider.getSignedUrl).toBe('function');
      expect(typeof provider.deleteFile).toBe('function');
      expect(typeof provider.validateConfig).toBe('function');
    });
  });
});
