const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const {
  createRoom,
  getAllRooms,
  updateRoom,
  deleteRoom,
  getOneRoom,
} = require('./room.services');
const { validateCreateRoom } = require('./room.validation');
const { auth } = require('../middleware/auth'); // Use the auth middleware

const roomRoute = express.Router();

// Create a room
roomRoute.post('/', auth, validateCreateRoom, expressAsyncHandler(createRoom));


// Get all rooms 
roomRoute.get('/', auth, expressAsyncHandler(getAllRooms));

// Get a room by ID
roomRoute.get('/:roomId', auth, expressAsyncHandler(getOneRoom));

// Update a room
roomRoute.put('/:roomId', auth, expressAsyncHandler(updateRoom));

// Delete a room
roomRoute.delete('/:roomId', auth, expressAsyncHandler(deleteRoom));

module.exports = roomRoute;