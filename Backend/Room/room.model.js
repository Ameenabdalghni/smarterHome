const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  house: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'House',
    required: [true, 'House is required'],
  },
});

// Virtual field to reference devices
roomSchema.virtual('devices', {
  ref: 'Device', // The model to reference
  localField: '_id', // The field in the Room model
  foreignField: 'room', // The field in the Device model
});

// Enable virtuals but disable the `id` field
roomSchema.set('toObject', { virtuals: true, id: false });
roomSchema.set('toJSON', { virtuals: true, id: false });

const Room = mongoose.model('Room', roomSchema);

module.exports = Room;