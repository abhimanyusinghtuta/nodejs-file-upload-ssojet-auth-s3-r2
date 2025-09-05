const StorageProviderFactory = require('../providers/storageProviderFactory');
const FileUtils = require('../utils/fileUtils');
const { ResponseUtil } = require('../utils/response');
const storageConfig = require('../config/storage');

class UploadController {
  static async uploadFile(req, res) {
    try {
      const file = req.file;
      const providerName = req.query.provider || storageConfig.default;

      // Validate file exists
      if (!file) {
        return ResponseUtil.badRequest(res, 'No file uploaded');
      }

      // Additional file validation
      if (!FileUtils.validateFileSize(file.size)) {
        return ResponseUtil.payloadTooLarge(res, 'File size exceeds the maximum limit');
      }

      if (!FileUtils.validateFileType(file.mimetype)) {
        return ResponseUtil.badRequest(res, `File type ${file.mimetype} is not allowed`);
      }

      // Validate storage provider
      let provider;
      try {
        provider = StorageProviderFactory.createProvider(providerName);
        provider.validateConfig();
      } catch (error) {
        return ResponseUtil.badRequest(res, `Storage provider error: ${error.message}`);
      }

      // Generate unique filename
      const filename = FileUtils.generateUniqueFilename(file.originalname);

      // Upload file
      const uploadResult = await provider.uploadFile(file, filename);

      // Prepare response data
      const responseData = {
        filename: filename,
        originalName: file.originalname,
        size: file.size,
        sizeFormatted: FileUtils.formatFileSize(file.size),
        mimeType: file.mimetype,
        url: uploadResult.url,
        provider: uploadResult.provider,
        bucket: uploadResult.bucket,
        key: uploadResult.key,
        uploadedAt: new Date().toISOString(),
        fileType: {
          isImage: FileUtils.isImageFile(file.mimetype),
          isPdf: FileUtils.isPdfFile(file.mimetype),
          isText: FileUtils.isTextFile(file.mimetype)
        },
        // Include user info if authenticated
        ...(req.user && {
          uploadedBy: {
            id: req.user.id,
            email: req.user.email,
            name: req.user.name
          }
        })
      };

      return ResponseUtil.success(res, responseData, 'File uploaded successfully', 201);

    } catch (error) {
      console.error('Upload error:', error);
      return ResponseUtil.serverError(res, 'Upload failed: ' + error.message);
    }
  }

  static async getProviders(req, res) {
    try {
      const availableProviders = StorageProviderFactory.getAvailableProviders();
      const defaultProvider = storageConfig.default;

      const responseData = {
        available: availableProviders,
        default: defaultProvider,
        supported: ['aws-s3', 'cloudflare-r2']
      };

      return ResponseUtil.success(res, responseData, 'Storage providers retrieved successfully');

    } catch (error) {
      console.error('Error getting providers:', error);
      return ResponseUtil.serverError(res, 'Failed to retrieve storage providers');
    }
  }

  static async validateProvider(req, res) {
    try {
      const { provider } = req.params;

      if (!provider) {
        return ResponseUtil.badRequest(res, 'Provider name is required');
      }

      StorageProviderFactory.validateProvider(provider);

      return ResponseUtil.success(res, { provider, valid: true }, 'Provider is valid and configured');

    } catch (error) {
      return ResponseUtil.badRequest(res, `Provider validation failed: ${error.message}`);
    }
  }
}

module.exports = UploadController;
