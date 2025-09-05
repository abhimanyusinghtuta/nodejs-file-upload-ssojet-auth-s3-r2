const multer = require('multer');
const { ResponseUtil } = require('../utils/response');
const storageConfig = require('../config/storage');

// Configure multer for memory storage
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: storageConfig.upload.maxFileSize,
    files: 1 // Only allow single file upload
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (storageConfig.upload.allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }
  }
});

// Middleware to handle upload errors
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return ResponseUtil.payloadTooLarge(res, 'File size exceeds the maximum limit');
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return ResponseUtil.badRequest(res, 'Too many files uploaded');
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return ResponseUtil.badRequest(res, 'Unexpected file field');
    }
  }
  
  if (err.message.includes('File type') && err.message.includes('not allowed')) {
    return ResponseUtil.badRequest(res, err.message);
  }
  
  next(err);
};

// Single file upload middleware
const uploadSingle = upload.single('file');

const uploadMiddleware = (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err) {
      return handleUploadError(err, req, res, next);
    }
    
    // Check if file was uploaded
    if (!req.file) {
      return ResponseUtil.badRequest(res, 'No file uploaded');
    }
    
    next();
  });
};

module.exports = {
  uploadMiddleware,
  handleUploadError
};
