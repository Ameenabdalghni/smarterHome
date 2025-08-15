const mongoose = require('mongoose');

const houseArchiveSchema = new mongoose.Schema({
  house: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'House',
    required: true,
  },
  date: {
    type: Date,
    required: true,
    default: () => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return d;
    },
  },
  total_devices: {
    type: Number,
    required: true,
    default: 0,
  },
  total_usage: {
    type: Number,
    required: true,
    default: 0,
  },
  total_kw: {
    type: Number,
    required: true,
    default: 0,
  },
});

const HouseArchive = mongoose.model('HouseArchive', houseArchiveSchema);

module.exports = HouseArchive;