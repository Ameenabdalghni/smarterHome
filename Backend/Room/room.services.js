const Room = require('./room.model');
const Res = require('../utils/response');
const Device = require('../Device/device.model');
const House = require('../House/house.model');
// Create a room
const createRoom = async (req, res) => {
  try {
    const { name, houseId } = req.body;

    const room = new Room({ name, house: houseId });
    await room.save();

    return res.status(201).json(Res.success('Room created successfully', room));
  } catch (error) {
    console.error('Error creating room:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Get all rooms 
const getAllRooms = async (req, res) => {
  try {

    let page = req.query.page || 1;
    let limit = req.query.limit || 10;

    let filter = {};
    if (req.query.house) {
      filter.house = req.query.house;
    }

    let rooms = await Room.find(filter);

    let filterCount = rooms.length;
    let totalcount = await Room.countDocuments();
    rooms = rooms.slice((page - 1) * limit, page * limit);

    return res.status(200).json(Res.success('Rooms retrieved successfully', 
      {
        rooms,
        totalcount,
        filterCount
      }
    ));
  } catch (error) {
    console.error('Error retrieving rooms:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Update a room
const updateRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { name } = req.body;

    const room = await Room.findByIdAndUpdate(
      roomId,
      { name },
      { new: true, runValidators: true }
    );

    if (!room) {
      return res.status(404).json(Res.error('Room not found'));
    }

    return res.status(200).json(Res.success('Room updated successfully', room));
  } catch (error) {
    console.error('Error updating room:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Delete a room
const deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findByIdAndDelete(roomId);

    if (!room) {
      return res.status(404).json(Res.error('Room not found'));
    }

    await Device.deleteMany({ room: roomId }); // Delete devices linked to the room
    await room.deleteOne(); // Delete the room from the database

    return res.status(200).json(Res.success('Room deleted successfully'));
  } catch (error) {
    console.error('Error deleting room:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};
const getOneRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId).populate({
      path: 'devices' // This will include all fields from devices
    });

    if (!room) {
      return res.status(404).json(Res.error('Room not found'));
    }
    let house= await House.findById(room.house);


    return res.status(200).json(Res.success('Room retrieved successfully', {room,
      price_per_kwh: house.price_per_kwh}
    ));
  } catch (error) {
    console.error('Error retrieving room:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

  

module.exports = {
  createRoom,
  getAllRooms,
  updateRoom,
  deleteRoom,
  getOneRoom,
};