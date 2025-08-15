const Contact = require('../Contact/Contact.model');
const House = require('../House/house.model'); // Import House model
const Room = require('../Room/room.model'); // Import Room model
const Device = require('../Device/device.model'); // Import Device model
const Res = require('../utils/response'); // Import the Res class

const home = async (req, res) => {
  try {
    // Fetch contacts and count
    let contacts = await Contact.find();
    let contactCount = contacts.length;

    // Fetch houses and count
    let houses = await House.find();
    let houseCount = houses.length;

    // Fetch rooms and count
    let rooms = await Room.find();
    let roomCount = rooms.length;

    // Fetch devices and count
    let devices = await Device.find();
    let deviceCount = devices.length;

    return res.status(200).json(
      Res.success('success', {
        contactCount,
        houseCount,
        roomCount,
        deviceCount,
      })
    );
  } catch (error) {
    console.error('Error in home service:', error);
    return Res.error(res, error.message);
  }
};

module.exports = {
  home,
};