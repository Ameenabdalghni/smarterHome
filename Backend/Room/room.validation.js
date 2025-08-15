const joi = require('joi');
const Res = require('../utils/response');

// Validation schema for creating a room
const createRoomSchema = joi.object({
  name: joi.string().min(2).max(50).required().messages({
    'string.base': 'Room name should be a type of text',
    'string.empty': 'Room name is required',
    'string.min': 'Room name should have a minimum length of 2',
    'string.max': 'Room name should have a maximum length of 50',
    'any.required': 'Room name is required',
  }),
  houseId: joi.string().required().messages({
    'string.base': 'House ID should be a type of text',
    'string.empty': 'House ID is required',
    'any.required': 'House ID is required',
  }),
});

// Middleware for validating room creation
const validateCreateRoom = (req, res, next) => {
  const { error } = createRoomSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errorArray = error.details.map((msg) => msg.message);
    return res.status(400).json(Res.error('Validation failed', [], errorArray));
  }
  next();
};

module.exports = {
  validateCreateRoom,
};