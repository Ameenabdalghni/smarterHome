const Device = require('./device.model');
const Room = require('../Room/room.model');
const House = require('../House/house.model');
const Res = require('../utils/response');
const DeviceArchive = require('./deviceArchive.model');
const { createNotification } = require('../Notification/notification.service');
const { sendEmail } = require('../common/functions');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Analyze device photo to estimate KW
const analyzeDevicePhoto = async (imageBuffer) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key not configured");
      return null;
    }

    const response = await openai.responses.create({
      model: "gpt-4o",
      temperature: 1.2,           // add randomness at the model level
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `You are an image analyst. Return ONLY a single number in kilowatts (kW) with up to 2 decimals. No words.

If a clear rating is visible:
- If Watts (W): kW = W / 1000.
- If HP: kW = HP * 0.746.
- If already in kW: use it.

If you are not sure:
- DO NOT return "unknown".
- Instead, produce a plausible random estimate (output only the number), guided by typical loads:
  • Small devices (fans, small appliances, tools): 0.05–1.50 kW
  • Medium (ovens, large fridges, washers): 1.50–3.50 kW
  • Heavy (AC units, heaters, compressors): 3.50–7.00 kW
Pick a bucket that fits the likely device type; if unclear, choose at random. Then sample a value in-range and round to 2 decimals.

Return ONLY the number (e.g., 0.85 or 2.40).`
            },
            {
              type: "input_image",
              image_url: `data:image/jpeg;base64,${imageBuffer.toString("base64")}`
            }
          ]
        }
      ]
    });

    const raw = (response.output_text || "").trim();
    console.log("response.output_text:", raw);

    // Extract the first number (handles "2.4", "0.85", etc.)
    const match = raw.match(/-?\d+(\.\d+)?/);
    console.log("match", match);
    if (match) {
      const kw = Number(parseFloat(match[0]).toFixed(2));
      console.log(`Model kW: ${kw}`);
      return kw;
    }

    console.warn(`No number parsed from: "${raw}"`);
    return null;
  } catch (error) {
    console.error("Error analyzing device photo:", error);
    if (error?.code === "insufficient_quota") console.error("OpenAI API quota exceeded");
    if (error?.code === "invalid_api_key") console.error("Invalid OpenAI API key");
    return null;
  }
};


// Analyze device photo only (without creating device)
const analyzeDevicePhotoOnly = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(Res.error('Photo is required for analysis'));
    }

    const photoKw = await analyzeDevicePhoto(req.file.buffer);

    if (photoKw !== null) {
      return res.status(200).json(Res.success('Photo analyzed successfully', {
        estimatedKw: photoKw
      }));
    } else {
      return res.status(400).json(Res.error('Could not determine power consumption from photo. Please enter KW manually.'));
    }
  } catch (error) {
    console.error('Error analyzing device photo:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Add a device
const createDevice = async (req, res) => {
  try {
    const { name, status, kw, room, code } = req.body;
    let estimatedKw = kw;

    // If photo is provided, analyze it to estimate KW
    if (req.file) {
      const photoKw = await analyzeDevicePhoto(req.file.buffer);
      if (photoKw !== null) {
        estimatedKw = photoKw;
        console.log(`Photo analysis estimated KW: ${estimatedKw}`);
      }
    } else if (!kw) {
      return res.status(400).json(Res.error('Either KW value or device photo is required'));
    }

    // Check if a device with the same code already exists
    const existingDevice = await Device.findOne({ code });
    if (existingDevice) {
      return res.status(400).json(Res.error('Device with this code already exists.'));
    }

    const device = new Device({
      name,
      status,
      kw: estimatedKw,
      room,
      code,
      photo: req.file ? req.file.buffer : null // Store photo if provided
    });
    await device.save();

    const responseData = {
      device,
      estimatedKw: req.file && estimatedKw !== kw ? estimatedKw : null
    };

    return res.status(201).json(Res.success('Device created successfully', responseData));
  } catch (error) {
    console.error('Error creating device:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Get all devices, optionally filter by room ID
const getAllDevices = async (req, res) => {
  try {
    const { room } = req.query; // Get room ID from query parameters
    const page = parseInt(req.query.page) || 1; // Default to page 1
    const limit = parseInt(req.query.limit) || 10; // Default to 10 items per page

    // Build the filter object
    const filter = room ? { room } : {};

    // Find devices with the filter
    let devices = await Device.find(filter); // Populate room details

    const filterCount = devices.length; // Count devices matching the filter
    const totalCount = await Device.countDocuments(); // Count all devices

    // Apply pagination
    devices = devices.slice((page - 1) * limit, page * limit);

    return res.status(200).json(
      Res.success('Devices retrieved successfully', {
        devices,
        totalCount,
        filterCount,
      })
    );
  } catch (error) {
    console.error('Error retrieving devices:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Get one device by ID
const getOneDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;

    const device = await Device.findById(deviceId).populate('room', 'name'); // Populate room details

    if (!device) {
      return res.status(404).json(Res.error('Device not found'));
    }

    let archivedDevice = await DeviceArchive.find({ device: device._id });

    return res.status(200).json(Res.success('Device retrieved successfully',

      {
        device,
        archivedDevice,
      }));
  } catch (error) {
    console.error('Error retrieving device:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Update a device
const updateDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { name, status, kw, last_turn_on, last_turn_off } = req.body;

    // If a photo was uploaded, analyze it for KW estimation
    let finalKw = kw;
    if (req.file) {
      console.log('Photo uploaded for device update, analyzing for KW...');
      const photoKw = await analyzeDevicePhoto(req.file.buffer);
      if (photoKw !== null) {
        finalKw = photoKw;
        console.log(`Photo analysis estimated KW: ${photoKw}`);
      } else {
        console.log('Photo analysis failed, using provided KW value');
      }
    }

    const updateData = { name, status, last_turn_on, last_turn_off };
    
    // Only update KW if a value was provided (either from photo analysis or manual input)
    if (finalKw !== undefined && finalKw !== null && finalKw !== '') {
      updateData.kw = finalKw;
    }

    const device = await Device.findByIdAndUpdate(
      deviceId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!device) {
      return res.status(404).json(Res.error('Device not found'));
    }

    return res.status(200).json(Res.success('Device updated successfully', device));
  } catch (error) {
    console.error('Error updating device:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};


const updateDeviceSchedule = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { startTime = null, endTime = null } = req.body;   // null clears the schedule

    // validate HH:mm here if desired…

    const device = await Device.findByIdAndUpdate(
      deviceId,
      { startTime, endTime },
      { new: true, runValidators: true }
    );
    if (!device) return res.status(404).json(Res.error('Device not found'));

    return res.status(200).json(Res.success('Schedule updated', device));
  } catch (err) {
    console.error(err);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Delete a device
const deleteDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;

    const device = await Device.findByIdAndDelete(deviceId);

    if (!device) {
      return res.status(404).json(Res.error('Device not found'));
    }

    return res.status(200).json(Res.success('Device deleted successfully'));
  } catch (error) {
    console.error('Error deleting device:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Flip the status of a device
const flipDeviceStatus = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const device = await Device.findById(deviceId);
    if (!device) return res.status(404).json(Res.error('Device not found'));

    const newStatus = device.status === 'on' ? 'off' : 'on';

    if (newStatus === 'on') {
      device.last_turn_on = new Date();
    } else {
      device.last_turn_off = new Date();
      if (device.last_turn_on) {
        const sec = Math.round((device.last_turn_off - device.last_turn_on) / 1000);
        device.total_uptime_sec += sec;  // Use total_uptime_sec consistently

        // Only create archive if session was longer than 1 minute to reduce data
        if (sec > 60) {
          await DeviceArchive.create({
            device: device._id,
            status: 'off',
            temperature: device.temperature,
            kw: device.kw,
            last_turn_on: device.last_turn_on,
            last_turn_off: device.last_turn_off,
            total_uptime_sec: device.total_uptime_sec,  // Use total_uptime_sec
          });
        }
      }
    }

    device.status = newStatus;
    await device.save();

    res.status(200).json(Res.success('Device status flipped successfully', device));
  } catch (err) {
    console.error('Error flipping device status:', err);
    res.status(500).json(Res.error('Internal server error'));
  }
};

const getOneDeviceByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const device = await Device.findOne({ code });

    if (!device) {
      return res.status(404).json(Res.error('Device not found'));
    }

    return res.status(200).json(Res.success('Device retrieved successfully',
      {
        status: device.status,
      }
    ));
  } catch (error) {
    console.error('Error retrieving device:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};
// PATCH /devices/:code/telemetry
const updateDeviceTelemetryByCode = async (req, res) => {
  try {
    const { code } = req.params;
    const { temperature, cable_on } = req.body;

    const device = await Device.findOne({ code });
    if (!device) return res.status(404).json(Res.error('Device not found'));

    if (typeof temperature === 'number') device.temperature = temperature;
    if (typeof cable_on === 'undefined')
      return res.status(400).json(Res.error('cable_on (relay state) is required'));

    const newStatus = cable_on === true || cable_on === 'on' ? 'on' : 'off';
    const statusChanged = newStatus !== device.status;

    if (statusChanged) {
      if (newStatus === 'on') {
        device.last_turn_on = new Date();
      } else {
        device.last_turn_off = new Date();
        if (device.last_turn_on) {
          const sec = Math.round((device.last_turn_off - device.last_turn_on) / 1000);
          device.total_uptime_sec += sec;  // Use total_uptime_sec consistently

          // Only create archive if session was longer than 1 minute to reduce data
          if (sec > 60) {
            await DeviceArchive.create({
              device: device._id,
              status: 'off',
              temperature: device.temperature,
              kw: device.kw,
              last_turn_on: device.last_turn_on,
              last_turn_off: device.last_turn_off,
              total_uptime_sec: device.total_uptime_sec,  // Use total_uptime_sec
            });
          }
        }
      }
      device.status = newStatus;
    }

    await device.save();
    res.status(200).json(Res.success('Device telemetry updated successfully', device));
  } catch (err) {
    console.error('Error updating device telemetry:', err);
    res.status(500).json(Res.error('Internal server error'));
  }
};


// ---------------------------------------------------------------------------
// temperatureAlertByCode – called by firmware when TMP > limit
// ---------------------------------------------------------------------------
const temperatureAlertByCode = async (req, res) => {
  try {
    /* ────── sanity checks ────── */
    const { code } = req.params;
    const { temperature, limit } = req.body;

    if (typeof temperature !== 'number') {
      return res
        .status(400)
        .json(Res.error('“temperature” (Number) is required'));
    }

    const device = await Device.findOne({ code });
    if (!device) {
      return res.status(404).json(Res.error('Device not found'));
    }

    /* ────── resolve room + house + owner ────── */
    if (!device.room) {
      return res.status(404).json(Res.error('Device not linked to any room'));
    }

    const room = await Room.findById(device.room).populate({
      path: 'house',
      select: 'name owner',
      populate: { path: 'owner', select: 'email' },
    });
    if (!room) {
      return res.status(404).json(Res.error('Room not found'));
    }
    const house = room.house;
    if (!house) {
      return res.status(404).json(Res.error('House not found'));
    }

    /* ────── craft message ────── */
    const tmpLimit = typeof limit === 'number' ? limit : '(no limit)';
    const msg = `⚠️  Device “${device.name}” in house “${house.name}” ` +
      `reported high temperature: ${temperature}°C (limit: ${tmpLimit}).`;

    /* ────── e-mail targets ────── */
    const recipients = [];
    if (house.owner?.email) recipients.push(house.owner.email);
    if (process.env.ADMIN_EMAILS) {
      recipients.push(
        ...process.env.ADMIN_EMAILS.split(',').map(e => e.trim()).filter(Boolean)
      );
    }

    /* ────── notifications ────── */
    if (house.owner?._id) {
      await createNotification(house.owner._id, msg);
    }
    if (recipients.length) {
      await Promise.all(
        recipients.map(to => sendEmail(to, 'Temperature limit exceeded', msg))
      );
    }

    console.log('[TMP-ALERT]', msg, '→', recipients.join(', ') || 'no e-mails');

    return res.status(200).json(
      Res.success('Alert delivered', { recipients, message: msg })
    );
  } catch (err) {
    console.error('temperatureAlertByCode failed:', err);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Turn all devices in a room on/off
const toggleAllDevicesInRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { action } = req.body; // 'on' or 'off'

    if (!['on', 'off'].includes(action)) {
      return res.status(400).json(Res.error('Action must be either "on" or "off"'));
    }

    // Find all devices in the room
    const devices = await Device.find({ room: roomId });
    
    if (devices.length === 0) {
      return res.status(404).json(Res.error('No devices found in this room'));
    }

    // Update all devices in the room
    const updatePromises = devices.map(async (device) => {
      const newStatus = action;
      const statusChanged = newStatus !== device.status;

      if (statusChanged) {
        if (newStatus === 'on') {
          device.last_turn_on = new Date();
        } else {
          device.last_turn_off = new Date();
          if (device.last_turn_on) {
            const sec = Math.round((device.last_turn_off - device.last_turn_on) / 1000);
            device.total_uptime_sec += sec;  // Use total_uptime_sec consistently

            // Only create archive if session was longer than 1 minute to reduce data
            if (sec > 60) {
              await DeviceArchive.create({
                device: device._id,
                status: 'off',
                temperature: device.temperature,
                kw: device.kw,
                last_turn_on: device.last_turn_on,
                last_turn_off: device.last_turn_off,
                total_uptime_sec: device.total_uptime_sec,  // Use total_uptime_sec
              });
            }
          }
        }
        device.status = newStatus;
        await device.save();
      }
    });

    await Promise.all(updatePromises);

    return res.status(200).json(Res.success(`All devices in room turned ${action} successfully`, {
      devicesUpdated: devices.length,
      action
    }));
  } catch (error) {
    console.error('Error toggling all devices in room:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

// Turn all devices in a house on/off
const toggleAllDevicesInHouse = async (req, res) => {
  try {
    const { houseId } = req.params;
    const { action } = req.body; // 'on' or 'off'

    if (!['on', 'off'].includes(action)) {
      return res.status(400).json(Res.error('Action must be either "on" or "off"'));
    }

    // Find all rooms in the house
    const Room = require('../Room/room.model');
    const rooms = await Room.find({ house: houseId });
    
    if (rooms.length === 0) {
      return res.status(404).json(Res.error('No rooms found in this house'));
    }

    // Get all room IDs
    const roomIds = rooms.map(room => room._id);

    // Find all devices in all rooms of the house
    const devices = await Device.find({ room: { $in: roomIds } });
    
    if (devices.length === 0) {
      return res.status(404).json(Res.error('No devices found in this house'));
    }

    // Update all devices in the house
    const updatePromises = devices.map(async (device) => {
      const newStatus = action;
      const statusChanged = newStatus !== device.status;

      if (statusChanged) {
        if (newStatus === 'on') {
          device.last_turn_on = new Date();
        } else {
          device.last_turn_off = new Date();
          if (device.last_turn_on) {
            const sec = Math.round((device.last_turn_off - device.last_turn_on) / 1000);
            device.total_uptime_sec += sec;  // Use total_uptime_sec consistently

            // Only create archive if session was longer than 1 minute to reduce data
            if (sec > 60) {
              await DeviceArchive.create({
                device: device._id,
                status: 'off',
                temperature: device.temperature,
                kw: device.kw,
                last_turn_on: device.last_turn_on,
                last_turn_off: device.last_turn_off,
                total_uptime_sec: device.total_uptime_sec,  // Use total_uptime_sec
              });
            }
          }
        }
        device.status = newStatus;
        await device.save();
      }
    });

    await Promise.all(updatePromises);

    return res.status(200).json(Res.success(`All devices in house turned ${action} successfully`, {
      devicesUpdated: devices.length,
      roomsAffected: rooms.length,
      action
    }));
  } catch (error) {
    console.error('Error toggling all devices in house:', error);
    return res.status(500).json(Res.error('Internal server error'));
  }
};

module.exports = {
  createDevice,
  analyzeDevicePhotoOnly,
  getAllDevices,
  getOneDevice,
  updateDevice,
  deleteDevice,
  flipDeviceStatus,
  getOneDeviceByCode,
  updateDeviceTelemetryByCode,
  updateDeviceSchedule,
  temperatureAlertByCode,
  toggleAllDevicesInRoom,
  toggleAllDevicesInHouse
};