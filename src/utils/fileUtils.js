const path = require('path');
const { v4: uuidv4 } = require('uuid');

class FileUtils {
  static generateUniqueFilename(originalName) {
    const ext = path.extname(originalName);
    const name = path.basename(originalName, ext);
    const uuid = uuidv4();
    const timestamp = Date.now();
    
    // Create a clean filename with UUID and timestamp
    const cleanName = name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
    return `${cleanName}-${timestamp}-${uuid}${ext}`;
  }

  static validateFileSize(size, maxSize = null) {
    const limit = maxSize || parseInt(process.env.MAX_FILE_SIZE) || 10485760; // 10MB default
    return size <= limit;
  }

  static validateFileType(mimetype, allowedTypes = null) {
    const allowed = allowedTypes || (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/gif').split(',');
    return allowed.includes(mimetype);
  }

  static getFileExtension(filename) {
    return path.extname(filename).toLowerCase();
  }

  static sanitizeFilename(filename) {
    // Remove special characters and spaces, replace with hyphens
    return filename.replace(/[^a-zA-Z0-9.-]/g, '-').toLowerCase();
  }

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static getMimeTypeFromExtension(filename) {
    const ext = this.getFileExtension(filename);
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.pdf': 'application/pdf',
      '.txt': 'text/plain',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    
    return mimeTypes[ext] || 'application/octet-stream';
  }

  static isImageFile(mimetype) {
    return mimetype.startsWith('image/');
  }

  static isPdfFile(mimetype) {
    return mimetype === 'application/pdf';
  }

  static isTextFile(mimetype) {
    return mimetype.startsWith('text/');
  }
}

module.exports = FileUtils;
