const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const { registerAdmin, loginAdmin } = require('./auth.services');

const authRoute = express.Router();

authRoute.post('/register', expressAsyncHandler(registerAdmin));

// Login for Admin
authRoute.post('/login', expressAsyncHandler(loginAdmin));

module.exports = authRoute;