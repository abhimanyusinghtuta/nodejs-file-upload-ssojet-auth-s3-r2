const storageConfig = {
    aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        region: process.env.AWS_REGION || 'us-east-1',
        bucket: process.env.AWS_S3_BUCKET
    },
    
    cloudflare: {
        accountId: process.env.CF_R2_ACCOUNT_ID,
        accessKeyId: process.env.CF_R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.CF_R2_SECRET_ACCESS_KEY,
        bucket: process.env.CF_R2_BUCKET_NAME,
        endpoint: process.env.CF_R2_ENDPOINT,
        publicUrl: process.env.CF_R2_PUBLIC_URL
    },
    
    default: process.env.DEFAULT_STORAGE_PROVIDER || 'aws-s3',
    
    upload: {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB
        allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/gif').split(',')
    }
};

module.exports = storageConfig;
