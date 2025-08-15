const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const {
  createHouse,
  grantAccess,
  getUserHouses,
  getAllHouses,
  updateHouse,
  deleteHouse,
  getOneHouse,
  removeAccess
} = require('./house.services');
const {
  validateCreateHouse,
  validateGrantAccess,
  validateUpdateHouse,
} = require('./house.validation');
const { auth } = require('../middleware/auth'); // Use the auth middleware

const houseRoute = express.Router();

// Create a house
houseRoute.post('/', auth, validateCreateHouse, expressAsyncHandler(createHouse));

// Grant access to another user
houseRoute.post('/grant-access', auth, validateGrantAccess, expressAsyncHandler(grantAccess));
houseRoute.post('/remove-access', auth, validateGrantAccess, expressAsyncHandler(removeAccess));

// Get all houses for a user
houseRoute.get('/', auth, expressAsyncHandler(getUserHouses));



// Get all houses (admin or general purpose)
houseRoute.get('/all',  expressAsyncHandler(getAllHouses));

// get one house by id
houseRoute.get('/:houseId', expressAsyncHandler(getOneHouse));
// Update a house
houseRoute.put('/:houseId', auth, validateUpdateHouse, expressAsyncHandler(updateHouse));

// Delete a house
houseRoute.delete('/:houseId', auth, expressAsyncHandler(deleteHouse));

module.exports = houseRoute;