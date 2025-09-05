const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const storageConfig = require('../config/storage');

class CloudflareR2Provider {
  constructor() {
    this.client = new S3Client({
      region: 'auto',
      endpoint: storageConfig.cloudflare.endpoint,
      credentials: {
        accessKeyId: storageConfig.cloudflare.accessKeyId,
        secretAccessKey: storageConfig.cloudflare.secretAccessKey
      }
    });
    this.bucket = storageConfig.cloudflare.bucket;
    this.publicUrl = storageConfig.cloudflare.publicUrl;
  }

  async uploadFile(file, filename) {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: filename,
        Body: file.buffer,
        ContentType: file.mimetype
      });

      await this.client.send(command);
      
      // Use custom domain if configured, otherwise use R2 endpoint
      let url;
      if (this.publicUrl) {
        url = `${this.publicUrl}/${filename}`;
      } else {
        const baseUrl = storageConfig.cloudflare.endpoint.replace('https://', '');
        url = `https://${baseUrl}/${this.bucket}/${filename}`;
      }
      
      return {
        url,
        provider: 'cloudflare-r2',
        bucket: this.bucket,
        key: filename
      };
    } catch (error) {
      throw new Error(`Cloudflare R2 upload failed: ${error.message}`);
    }
  }

  async getSignedUrl(filename, expiresIn = 3600) {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: filename
      });
      
      const url = await getSignedUrl(this.client, command, { expiresIn });
      return url;
    } catch (error) {
      throw new Error(`Failed to generate signed URL: ${error.message}`);
    }
  }

  async deleteFile(filename) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: filename
      });
      
      await this.client.send(command);
      return true;
    } catch (error) {
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  validateConfig() {
    const required = ['accountId', 'accessKeyId', 'secretAccessKey', 'bucket', 'endpoint'];
    const missing = required.filter(key => !storageConfig.cloudflare[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing Cloudflare R2 configuration: ${missing.join(', ')}`);
    }
    
    return true;
  }
}

module.exports = CloudflareR2Provider;
