const joi = require('joi');
const Res = require('../utils/response'); // Import the Res class

// Validation schema for creating a house
const createHouseSchema = joi.object({
  name: joi.string().min(2).max(50).required().messages({
    'string.base': 'House name should be a type of text',
    'string.empty': 'House name is required',
    'string.min': 'House name should have a minimum length of 2',
    'string.max': 'House name should have a maximum length of 50',
    'any.required': 'House name is required',
  }),
  money_limit: joi.number().min(0).default(0).messages({
    'number.base': 'Money limit should be a number',
    'number.min': 'Money limit cannot be negative',
    'any.default': 'Money limit defaults to 0 if not specified',
  }),
  price_per_kwh: joi.number().min(0).default(0.15).messages({
    'number.base': 'Price per kWh should be a number',
    'number.min': 'Price per kWh cannot be negative',
    'any.default': 'Price per kWh defaults to 0.15 if not specified',
  }),
});

// Validation schema for granting access
const grantAccessSchema = joi.object({
  houseId: joi.string().required().messages({
    'string.base': 'House ID should be a type of text',
    'string.empty': 'House ID is required',
    'any.required': 'House ID is required',
  }),
  userId: joi.string().required().messages({
    'string.base': 'User ID should be a type of text',
    'string.empty': 'User ID is required',
    'any.required': 'User ID is required',
  }),
});

// Validation schema for updating a house
const updateHouseSchema = joi
  .object({
    name: joi.string().min(2).max(50),   // optional
    money_limit: joi.number().min(0),           // optional
    price_per_kwh: joi.number().min(0),           // optional
  })
  // make sure the caller changes *something*
  .or('name', 'money_limit', 'price_per_kwh');

// Middleware for validating house creation
const validateCreateHouse = (req, res, next) => {
  const { error } = createHouseSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

// Middleware for validating granting access
const validateGrantAccess = (req, res, next) => {
  const { error } = grantAccessSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

// Middleware for validating house updates
const validateUpdateHouse = (req, res, next) => {
  const { error } = updateHouseSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

module.exports = {
  validateCreateHouse,
  validateGrantAccess,
  validateUpdateHouse,
};