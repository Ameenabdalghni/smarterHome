const joi = require('joi');
const Res = require('../utils/response');

// Validation schema for creating a device
const createDeviceSchema = joi.object({
  name: joi.string().min(2).max(50).required().messages({
    'string.base': 'Device name should be a type of text',
    'string.empty': 'Device name is required',
    'string.min': 'Device name should have a minimum length of 2',
    'string.max': 'Device name should have a maximum length of 50',
    'any.required': 'Device name is required',
  }),
  status: joi.string().valid('on', 'off').required().messages({
    'string.base': 'Status should be a type of text',
    'any.only': 'Status must be either "on" or "off"',
    'any.required': 'Status is required',
  }),
  kw: joi.number().positive().optional().messages({
    'number.base': 'KW should be a number',
    'number.positive': 'KW must be a positive number',
  }),
  room: joi.string().required().messages({
    'string.base': 'Room ID should be a type of text',
    'string.empty': 'Room ID is required',
    'any.required': 'Room ID is required',
  }),
  code: joi.string().required().messages({
    'string.base': 'Device code should be a type of text',
    'string.empty': 'Device code is required',
    'any.required': 'Device code is required',
  }),
});

// Middleware for validating device creation
const validateCreateDevice = (req, res, next) => {
  // If no KW is provided and no photo is uploaded, return error
  if (!req.body.kw && !req.file) {
    return res.status(400).json(Res.error('Either KW value or device photo is required'));
  }

  const { error } = createDeviceSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

module.exports = {
  validateCreateDevice,
};