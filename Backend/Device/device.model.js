const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
    unique: true,
  },
  temperature: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['on', 'off'],
    required: true,
    default: 'off',
  },
  kw: {
    type: Number,
    required: true,
  },
  last_turn_on: {
    type: Date,
    default: Date.now,
  },
  last_turn_off: {
    type: Date,
    default: Date.now,
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  total_uptime_sec: { type: Number, default: 0 },          // seconds - single source of truth
  // scheduling (store as "HH:mm" 24-h string, null = disabled)
  startTime: { type: String, default: null }, // e.g. "07:30"
  endTime: { type: String, default: null },
  // Device photo for AI analysis
  photo: {
    type: Buffer,
    default: null,
  },
});

const Device = mongoose.model('Device', deviceSchema);

module.exports = Device;