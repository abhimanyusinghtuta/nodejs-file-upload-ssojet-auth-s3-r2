const express = require('express');
const UploadController = require('../controllers/uploadController');
const { uploadMiddleware } = require('../middleware/upload');
const { validateRequest, uploadRequestSchema } = require('../middleware/validation');

const router = express.Router();

// Upload file endpoint
router.post('/upload', 
  uploadMiddleware,
  validateRequest(uploadRequestSchema),
  UploadController.uploadFile
);

// Get available storage providers
router.get('/providers', UploadController.getProviders);

// Validate specific provider
router.get('/providers/:provider/validate', UploadController.validateProvider);

module.exports = router;
