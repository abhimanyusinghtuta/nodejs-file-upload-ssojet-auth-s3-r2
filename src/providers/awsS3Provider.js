const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const storageConfig = require('../config/storage');

class AWSS3Provider {
  constructor() {
    this.client = new S3Client({
      region: storageConfig.aws.region,
      credentials: {
        accessKeyId: storageConfig.aws.accessKeyId,
        secretAccessKey: storageConfig.aws.secretAccessKey
      }
    });
    this.bucket = storageConfig.aws.bucket;
  }

  async uploadFile(file, filename) {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: filename,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read'
      });

      await this.client.send(command);
      
      const url = `https://${this.bucket}.s3.${storageConfig.aws.region}.amazonaws.com/${filename}`;
      
      return {
        url,
        provider: 'aws-s3',
        bucket: this.bucket,
        key: filename
      };
    } catch (error) {
      throw new Error(`AWS S3 upload failed: ${error.message}`);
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
    const required = ['accessKeyId', 'secretAccessKey', 'region', 'bucket'];
    const missing = required.filter(key => !storageConfig.aws[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing AWS S3 configuration: ${missing.join(', ')}`);
    }
    
    return true;
  }
}

module.exports = AWSS3Provider;
