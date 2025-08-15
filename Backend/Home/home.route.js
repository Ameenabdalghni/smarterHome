const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const { auth } = require('../middleware/auth'); // Ensure this is a function

const { home } = require('./home.services');

const homeRoute = express.Router();


homeRoute.get(
  '/',
  auth,
  expressAsyncHandler(home)
);


module.exports = homeRoute;