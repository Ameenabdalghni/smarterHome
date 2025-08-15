const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('./user.services');
const { registerValidation, loginValidation } = require('./user.validation');

const userRoute = express.Router();

// Register a user
userRoute.post('/register', registerValidation, expressAsyncHandler(registerUser));

// Login a user
userRoute.post('/login', loginValidation, expressAsyncHandler(loginUser));

// Get all users
userRoute.get('/', expressAsyncHandler(getAllUsers));

// Get a user by ID
userRoute.get('/:id', expressAsyncHandler(getUserById));

// Update a user by ID
userRoute.put('/:id', expressAsyncHandler(updateUser));

// Delete a user by ID
userRoute.delete('/:id', expressAsyncHandler(deleteUser));

module.exports = userRoute;