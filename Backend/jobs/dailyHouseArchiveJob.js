/***************************************************************************
 * jobs/archiveHouses.js  –  nightly snapshot + cost/budget e-mail
 * ------------------------------------------------------------------------
 *  • Works with existing schemas (House, Room, Device, DeviceArchive,
 *    HouseArchive) – no migrations needed.
 *  • Month-to-date kWh is now computed by   (live uptime – baseline uptime),
 *    where baseline = last DeviceArchive row < 1st-of-month.
 *  • Each device's kW rating is used to calculate its individual kWh consumption.
 *  • Uses total_uptime_sec consistently for accurate calculations.
 ***************************************************************************/

const cron = require('node-cron');
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const tz = require('dayjs/plugin/timezone');

const House = require('../House/house.model');
const Room = require('../Room/room.model');
const Device = require('../Device/device.model');
const DeviceArchive = require('../Device/deviceArchive.model');
const HouseArchive = require('../House/houseArchive.model');

const { sendEmail } = require('../common/functions');
const { createNotification } = require('../Notification/notification.service');

dayjs.extend(utc); dayjs.extend(tz);
const IL_TZ = 'Asia/Jerusalem';

/* ------------------------------------------------------------------ */
/*  MAIN JOB                                                          */
/* ------------------------------------------------------------------ */
async function archiveHouses() {
  const todayIL = dayjs().tz(IL_TZ).startOf('day');      // 00:00 IL
  const monthIL = todayIL.startOf('month');              // 1st of month IL
  const houses = await House.find().populate('owner', 'email');

  console.log(`Starting daily archive for ${houses.length} houses on ${todayIL.format('YYYY-MM-DD')}`);

  for (const house of houses) {
    console.log(`Processing house: ${house.name}`);
    
    /* ─── collect devices in this house ───────────────────────────── */
    const roomIds = await Room.find({ house: house._id }).distinct('_id');
    const devices = await Device.find({ room: { $in: roomIds } });
    
    console.log(`Found ${devices.length} devices in house ${house.name}`);

    /* ─── DAILY SNAPSHOT ──────────────────────────────────────────── */
    const now = Date.now();
    let totalKW = 0;
    let dailyKwh = 0;
    const deviceDetails = [];

    for (const d of devices) {
      const deviceKW = +d.kw || 0;
      totalKW += deviceKW;

      // Calculate total seconds of usage (finished sessions + current session)
      let totalSeconds = +d.total_uptime_sec || 0;  // Use total_uptime_sec consistently
      if (d.status === 'on' && d.last_turn_on) {              // current open session
        const currentSessionSeconds = Math.round((now - d.last_turn_on) / 1000);
        totalSeconds += currentSessionSeconds;
      }

      // Calculate kWh for this device: kW × hours = kWh
      const deviceHours = totalSeconds / 3600;  // Convert seconds to hours
      const deviceKwh = deviceKW * deviceHours;
      dailyKwh += deviceKwh;

      deviceDetails.push({
        name: d.name,
        kw: deviceKW,
        hours: deviceHours.toFixed(2),
        kwh: deviceKwh.toFixed(3),
        status: d.status
      });
    }

    console.log(`Daily kWh breakdown for ${house.name}:`, deviceDetails);
    console.log(`Total daily kWh: ${dailyKwh.toFixed(3)} kWh`);

    await HouseArchive.create({
      house: house._id,
      date: todayIL.toDate(),
      total_devices: devices.length,
      total_usage: +dailyKwh.toFixed(3),
      total_kw: totalKW,
    });

    /* ─── MONTH-TO-DATE USAGE  (optimized method) ─────────────────── */
    let monthKwh = 0;
    const monthDeviceDetails = [];

    // Batch query all device archives for this month to improve performance
    const deviceIds = devices.map(d => d._id);
    const monthArchives = await DeviceArchive.find({
      device: { $in: deviceIds },
      last_turn_off: { $lt: monthIL.toDate() }
    }).sort({ device: 1, last_turn_off: -1 });

    // Group archives by device for faster lookup
    const baselineByDevice = {};
    monthArchives.forEach(archive => {
      if (!baselineByDevice[archive.device]) {
        baselineByDevice[archive.device] = archive.total_uptime_sec || 0;
      }
    });

    for (const d of devices) {
      const deviceKW = +d.kw || 0;
      
      // Get baseline from pre-fetched data
      const baselineSec = baselineByDevice[d._id] || 0;

      /* current cumulative seconds (finished + open session) */
      let currentSec = +d.total_uptime_sec || 0;  // Use total_uptime_sec consistently
      if (d.status === 'on' && d.last_turn_on) {
        currentSec += Math.round((now - d.last_turn_on) / 1000);
      }

      // Calculate this month's usage: current - baseline
      const monthSec = Math.max(0, currentSec - baselineSec);
      const monthHours = monthSec / 3600;  // Convert to hours
      const deviceMonthKwh = deviceKW * monthHours;  // kW × hours = kWh
      monthKwh += deviceMonthKwh;

      monthDeviceDetails.push({
        name: d.name,
        kw: deviceKW,
        monthHours: monthHours.toFixed(2),
        monthKwh: deviceMonthKwh.toFixed(3),
        baselineSec: baselineSec,
        currentSec: currentSec
      });
    }

    console.log(`Month-to-date kWh breakdown for ${house.name}:`, monthDeviceDetails);
    console.log(`Total month kWh: ${monthKwh.toFixed(3)} kWh`);

    /* ─── COST / BUDGET COMPUTATION ──────────────────────────────── */
    const price = +house.price_per_kwh || 0;
    const limit = +house.money_limit || 0;
    const cost = monthKwh * price;

    console.log(`House ${house.name} - Price per kWh: ₪${price}, Month kWh: ${monthKwh.toFixed(3)}, Cost: ₪${cost.toFixed(2)}`);

    if (price > 0) {
      let msg;
      if (!limit) {
        msg = `Month-to-date cost: ₪${cost.toFixed(2)} (no budget set).`;
      } else if (cost > limit) {
        msg = `⚠️ Budget exceeded! Cost: ₪${cost.toFixed(2)} / Limit: ₪${limit}`;
      } else if (cost > limit * 0.8) {
        msg = `Warning: close to budget. Cost: ₪${cost.toFixed(2)} / Limit: ₪${limit}`;
      } else {
        msg = `Good job! Cost so far: ₪${cost.toFixed(2)} (limit ₪${limit}).`;
      }

      console.log('House', house.name, '→', msg);
      console.log("house.owner", house.owner);
      
      if (house.owner?.email) await sendEmail(house.owner.email, 'Daily Energy Update', msg);
      if (house.owner?._id) await createNotification(house.owner._id, msg);
    }
  }

  console.log('House archive finished', todayIL.format('YYYY-MM-DD'));
}

/* ------------------------------------------------------------------ */
/*  CRON REGISTRATION                                                 */
/* ------------------------------------------------------------------ */
// testing:   */15 * * * * *
// prod IL:   0 0 * * *
cron.schedule('0 0 * * *', () => archiveHouses().catch(console.error), {
  timezone: IL_TZ,
});

module.exports = { archiveHouses };
