const mongoose = require('mongoose');

const deviceArchiveSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
  },
  status: String,
  temperature: Number,
  kw: Number,
  last_turn_on: Date,
  last_turn_off: Date,
  total_uptime_sec: Number,  // Changed from total_uptime for consistency
  snapshot_at: {
    type: Date,
    default: Date.now,
  },
});

// Add indexes for better performance in monthly calculations
deviceArchiveSchema.index({ device: 1, last_turn_off: -1 });
deviceArchiveSchema.index({ last_turn_off: 1 });

const DeviceArchive = mongoose.model('DeviceArchive', deviceArchiveSchema);

module.exports = DeviceArchive;