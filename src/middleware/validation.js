const Joi = require('joi');
const { ResponseUtil } = require('../utils/response');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req, { allowUnknown: true });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return ResponseUtil.badRequest(res, 'Validation failed', errors);
    }
    
    next();
  };
};

const uploadRequestSchema = Joi.object({
  query: Joi.object({
    provider: Joi.string().valid('aws-s3', 'cloudflare-r2').optional()
  }).optional(),
  
  body: Joi.object().optional(),
  
  file: Joi.object({
    fieldname: Joi.string().required(),
    originalname: Joi.string().required(),
    encoding: Joi.string().required(),
    mimetype: Joi.string().required(),
    size: Joi.number().positive().required(),
    buffer: Joi.binary().required()
  }).optional() // Optional here because it's checked in upload middleware
});

module.exports = {
  validateRequest,
  uploadRequestSchema
};
