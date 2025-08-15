const House = require('./house.model');
const Res = require('../utils/response');
const Room = require('../Room/room.model');
const Device = require('../Device/device.model');
const HouseArchive = require('./houseArchive.model'); // Add this at the top

// Create a house
const createHouse = async (req, res) => {
  try {
    const { name, money_limit , price_per_kwh} = req.body;
    const owner = req.user.id; // Assuming user ID is available in `req.user`

    const house = new House({ name, owner, money_limit, price_per_kwh });
    await house.save();

    return res.status(201).json(Res.success('House created successfully', house));
  } catch (error) {
    console.error('Error creating house:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Grant access to another user
const grantAccess = async (req, res) => {
  try {
    const { houseId, userId } = req.body;

    const house = await House.findById(houseId);

    if (!house) {
      return res.status(404).json(Res.error('House not found'));
    }

    if (house.owner.toString() !== req.user.id) {
      return res.status(403).json(Res.error('You are not the owner of this house'));
    }

    if (!house.access.includes(userId)) {
      house.access.push(userId);
      await house.save();
    }

    return res.status(200).json(Res.success('Access granted successfully', house));
  } catch (error) {
    console.error('Error granting access:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};


const removeAccess = async (req, res) => {
  try {
    const { houseId, userId } = req.body;

    const house = await House.findById(houseId);

    if (!house) {
      return res.status(404).json(Res.error('House not found'));
    }

    if (house.owner.toString() !== req.user.id) {
      return res.status(403).json(Res.error('You are not the owner of this house'));
    }

    const initialLength = house.access.length;
    house.access = house.access.filter(id => id.toString() !== userId);

    if (house.access.length !== initialLength) {
      await house.save();
    }

    return res.status(200).json(Res.success('Access removed successfully', house));
  } catch (error) {
    console.error('Error removing access:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Get all houses for a user
const getUserHouses = async (req, res) => {
  try {
    let page = req.query.page || 1;
    let limit = req.query.limit || 10;

    const houses = await House.find({
      $or: [{ owner: req.user.id }, { access: req.user.id }],
    })
      .populate('owner access', 'first_name last_name email phone');

    let filterCount = houses.length;
    let totalcount = await House.countDocuments({
      $or: [{ owner: req.user.id }, { access: req.user.id }],
    });

    const paginatedHouses = houses.slice((page - 1) * limit, page * limit);

    return res.status(200).json(
      Res.success('Houses retrieved successfully', {
        houses: paginatedHouses,
        totalcount,
        filterCount,
      })
    );
  } catch (error) {
    console.error('Error retrieving houses:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Get all houses (admin or general purpose)
const getAllHouses = async (req, res) => {
  try {
     let page = req.query.page || 1;
        let limit = req.query.limit || 10;
    
       
        let houses = await House.find().populate('owner access', 'first_name last_name email phone');

        let filterCount = houses.length;
        let totalcount = await Room.countDocuments();
        houses = houses.slice((page - 1) * limit, page * limit);
    
        return res.status(200).json(Res.success('Rooms retrieved successfully', 
          {
            houses,
            totalcount,
            filterCount
          }
      
        ))
      }catch (error) {
    console.error('Error retrieving all houses:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Update a house
const updateHouse = async (req, res) => {
  try {
    const { houseId } = req.params;
    const { name , price_per_kwh , money_limit} = req.body;

    const house = await House.findById(houseId);

    if (!house) {
      return res.status(404).json(Res.error('House not found'));
    }

    if (house.owner.toString() !== req.user.id) {
      return res.status(403).json(Res.error('You are not the owner of this house'));
    }

    house.name = name || house.name;
    house.price_per_kwh = price_per_kwh || house.price_per_kwh;
    house.money_limit = money_limit || house.money_limit;
    await house.save();

    return res.status(200).json(Res.success('House updated successfully', house));
  } catch (error) {
    console.error('Error updating house:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Delete a house
const deleteHouse = async (req, res) => {
  try {
    const { houseId } = req.params;

    const house = await House.findById(houseId);

    if (!house) {
      return res.status(404).json(Res.error('House not found'));
    }

    if (house.owner.toString() !== req.user.id) {
      return res.status(403).json(Res.error('You are not the owner of this house'));
    }


    // Delete devices linked to the rooms of the house
    const rooms = await Room.find({ house: houseId });
    const roomIds = rooms.map(room => room._id);
    await Device.deleteMany({ room: { $in: roomIds } });

    // Delete associated rooms before deleting the house
    await Room.deleteMany({ house: houseId });

    // Delete the house
    await house.deleteOne();


    return res.status(200).json(Res.success('House deleted successfully'));
  } catch (error) {
    console.error('Error deleting house:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

const getOneHouse = async (req, res) => {
  try {
    const { houseId } = req.params;

    const house = await House.findById(houseId)
      .populate('owner access', 'first_name last_name email phone')
      .populate({
        path: 'rooms',
        select: 'name',
      });

    if (!house) {
      return res.status(404).json(Res.error('House not found'));
    }

    // Get house history from HouseArchive
    const history = await HouseArchive.find({ house: houseId }).sort({ date: -1 });

    return res.status(200).json(Res.success('House retrieved successfully', {
      house,
      history, // Add history to the response
    }));
  } catch (error) {
    console.error('Error retrieving house:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};
module.exports = {
  createHouse,
  grantAccess,
  getUserHouses,
  getAllHouses,
  updateHouse,
  deleteHouse,
  getOneHouse,
  removeAccess
};