const Joi = require('joi');

const uploadValidation = {
  query: Joi.object({
    provider: Joi.string().valid('aws-s3', 'cloudflare-r2').optional()
  }),
  
  file: Joi.object({
    fieldname: Joi.string().required(),
    originalname: Joi.string().required(),
    encoding: Joi.string().required(),
    mimetype: Joi.string().required(),
    size: Joi.number().max(parseInt(process.env.MAX_FILE_SIZE) || 10485760).required(),
    buffer: Joi.binary().required()
  }).required()
};

const validateFileType = (mimetype) => {
  const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/gif').split(',');
  return allowedTypes.includes(mimetype);
};

module.exports = {
  uploadValidation,
  validateFileType
};
