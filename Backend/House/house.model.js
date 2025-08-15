const mongoose = require('mongoose');

const houseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  money_limit: {
    type: Number,
    default: 0, // Default to 0 if not specified
  },
  price_per_kwh: {
    type: Number,
    default: 0.15, // Default price per kWh
  },
  access: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
});

// Virtual field to reference rooms
houseSchema.virtual('rooms', {
  ref: 'Room', // The model to reference
  localField: '_id', // The field in the House model
  foreignField: 'house', // The field in the Room model
});

// Enable virtuals but disable the `id` field
houseSchema.set('toObject', { virtuals: true, id: false });
houseSchema.set('toJSON', { virtuals: true, id: false });

const House = mongoose.model('House', houseSchema);

module.exports = House;