const joi = require('joi');
const Res = require('../utils/response'); // Import the Res class

// Validation schema
const schema = joi.object({
  name: joi.string().min(2).max(50).required().messages({
    'string.base': 'Name should be a type of text',
    'string.empty': 'Name is required',
    'string.min': 'Name should have a minimum length of 2',
    'string.max': 'Name should have a maximum length of 50',
    'any.required': 'Name is required',
  }),
  email: joi.string().email().required().messages({
    'string.base': 'Email should be a type of text',
    'string.empty': 'Email is required',
    'string.email': 'Email must be a valid email',
    'any.required': 'Email is required',
  }),
  phone: joi.string().min(10).max(15).required().messages({
        'string.base': 'Phone should be a type of text',
        'string.empty': 'Phone is required',
        'string.min': 'Phone should have a minimum length of 10',
        'string.max': 'Phone should have a maximum length of 15',
        'any.required': 'Phone is required',
    }),
  message: joi.string().min(10).max(500).required().messages({
    'string.base': 'Message should be a type of text',
    'string.empty': 'Message is required',
    'string.min': 'Message should have a minimum length of 5',
    'string.max': 'Message should have a maximum length of 500',
    'any.required': 'Message is required',
  }),
 
});

// Middleware for validation
const contactValidation = (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

module.exports = contactValidation;