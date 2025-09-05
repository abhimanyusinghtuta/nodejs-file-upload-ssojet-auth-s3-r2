const AWSS3Provider = require('./awsS3Provider');
const CloudflareR2Provider = require('./cloudflareR2Provider');

class StorageProviderFactory {
  static createProvider(providerName) {
    switch (providerName) {
      case 'aws-s3':
        return new AWSS3Provider();
      case 'cloudflare-r2':
        return new CloudflareR2Provider();
      default:
        throw new Error(`Unsupported storage provider: ${providerName}`);
    }
  }

  static getAvailableProviders() {
    const providers = [];
    
    try {
      const awsProvider = new AWSS3Provider();
      awsProvider.validateConfig();
      providers.push('aws-s3');
    } catch (error) {
      console.warn('AWS S3 provider not configured properly:', error.message);
    }

    try {
      const r2Provider = new CloudflareR2Provider();
      r2Provider.validateConfig();
      providers.push('cloudflare-r2');
    } catch (error) {
      console.warn('Cloudflare R2 provider not configured properly:', error.message);
    }

    return providers;
  }

  static validateProvider(providerName) {
    try {
      const provider = this.createProvider(providerName);
      return provider.validateConfig();
    } catch (error) {
      throw new Error(`Provider validation failed: ${error.message}`);
    }
  }
}

module.exports = StorageProviderFactory;
