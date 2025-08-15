const joi = require('joi');
const Res = require('../utils/response'); // Import the Res class

// Validation schema for user registration
const registerSchema = joi.object({
  first_name: joi.string().min(2).max(50).required().messages({
    'string.base': 'First name should be a type of text',
    'string.empty': 'First name is required',
    'string.min': 'First name should have a minimum length of 2',
    'string.max': 'First name should have a maximum length of 50',
    'any.required': 'First name is required',
  }),
  last_name: joi.string().min(2).max(50).required().messages({
    'string.base': 'Last name should be a type of text',
    'string.empty': 'Last name is required',
    'string.min': 'Last name should have a minimum length of 2',
    'string.max': 'Last name should have a maximum length of 50',
    'any.required': 'Last name is required',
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
  password: joi.string().required().messages({
    'string.base': 'Password should be a type of text',
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

// Validation schema for user login
const loginSchema = joi.object({
  phone: joi.string().min(10).max(15).required().messages({
    'string.base': 'Phone should be a type of text',
    'string.empty': 'Phone is required',
    'string.min': 'Phone should have a minimum length of 10',
    'string.max': 'Phone should have a maximum length of 15',
    'any.required': 'Phone is required',
  }),
  password: joi.string().required().messages({
    'string.base': 'Password should be a type of text',
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

// Middleware for registration validation
const registerValidation = (req, res, next) => {
  const { error } = registerSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

// Middleware for login validation
const loginValidation = (req, res, next) => {
  const { error } = loginSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

module.exports = {
  registerValidation,
  loginValidation,
};