const express = require('express');
const expressAsyncHandler = require('express-async-handler');
const multer = require('multer');
const {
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

} = require('./device.services');
const { validateCreateDevice } = require('./device.validation');
const { auth } = require('../middleware/auth'); // Use the auth middleware

const deviceRoute = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Analyze device photo only
deviceRoute.post('/analyze-photo', auth, upload.single('photo'), expressAsyncHandler(analyzeDevicePhotoOnly));

// Add a device with optional photo upload
deviceRoute.post('/', auth, upload.single('photo'), validateCreateDevice, expressAsyncHandler(createDevice));

// Get all devices
deviceRoute.get('/', auth, expressAsyncHandler(getAllDevices));

deviceRoute.get('/code/:code', expressAsyncHandler(getOneDeviceByCode));

// Update device telemetry by code
deviceRoute.post('/code/:code', expressAsyncHandler(updateDeviceTelemetryByCode));

// Get one device by ID
deviceRoute.get('/:deviceId', auth, expressAsyncHandler(getOneDevice));

// Update a device
deviceRoute.put('/:deviceId', auth, upload.single('photo'), expressAsyncHandler(updateDevice));

// Delete a device
deviceRoute.delete('/:deviceId', auth, expressAsyncHandler(deleteDevice));

// Flip the status of a device
deviceRoute.patch('/:deviceId/flip-status', auth, expressAsyncHandler(flipDeviceStatus));

deviceRoute.patch(
  '/:deviceId/schedule',
  auth,
  expressAsyncHandler(updateDeviceSchedule)
);

// ────────────────────────────────────────────────────────────────
// Temperature-limit alert  (device firmware → server)
// POST /devices/code/:code/temperature-alert
// Body: { temperature: Number, limit: Number }   // limit is optional
// ────────────────────────────────────────────────────────────────
deviceRoute.post(
  '/code/:code/temperature-alert',
  expressAsyncHandler(temperatureAlertByCode)
);

// ────────────────────────────────────────────────────────────────
// Bulk device operations
// ────────────────────────────────────────────────────────────────

// Turn all devices in a room on/off
deviceRoute.patch(
  '/room/:roomId/toggle-all',
  auth,
  expressAsyncHandler(toggleAllDevicesInRoom)
);

// Turn all devices in a house on/off
deviceRoute.patch(
  '/house/:houseId/toggle-all',
  auth,
  expressAsyncHandler(toggleAllDevicesInHouse)
);

module.exports = deviceRoute;