const cron = require('node-cron');
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
const Device = require('../Device/device.model');

dayjs.extend(utc);
dayjs.extend(timezone);

const ISRAEL_TZ = 'Asia/Jerusalem';

/* ————————————————— helpers ————————————————— */

const parseHHMM = (str) => {
    if (!str) return null;
    const [h, m] = str.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return { h, m };                       // return plain numbers
};

const isWithinWindow = (now, startObj, endObj) => {
    if (!startObj || !endObj) return false;

    // Build "today" Date objects in Israel TZ
    const start = dayjs(now).hour(startObj.h).minute(startObj.m).second(0).millisecond(0);
    const end = dayjs(now).hour(endObj.h).minute(endObj.m).second(0).millisecond(0);


    // Same-day interval (e.g. 07:00-19:00)
    if (start.isBefore(end) || start.isSame(end)) {
        return now.isAfter(start) && now.isBefore(end) || now.isSame(start) || now.isSame(end);
    }

    // Overnight interval (e.g. 22:00-06:00 next day)
    // ON if now >= start OR now <= end
    return now.isAfter(start) || now.isBefore(end) || now.isSame(start) || now.isSame(end);
};

/* ————————————————— main job ————————————————— */

async function scheduleDevices() {
    const now = dayjs().tz(ISRAEL_TZ);          // current time in IL
    const devices = await Device.find({
        $or: [{ startTime: { $ne: null } }, { endTime: { $ne: null } }],
    });

    for (const device of devices) {
        const startObj = parseHHMM(device.startTime);
        const endObj = parseHHMM(device.endTime);


        // If either start or end missing, skip the continuous-window logic
        if (!startObj || !endObj) {
            // Fallback: one-minute trigger (your old behaviour)
            await oneMinuteTrigger(device, now, startObj, endObj);
            continue;
        }

        const shouldBeOn = isWithinWindow(now, startObj, endObj);
        console.log("shouldBeOn", shouldBeOn);
        console.log("device.status", device.status);

        if (shouldBeOn && device.status !== 'on') {
            device.status = 'on';
            device.last_turn_on = new Date();
            await device.save();
            console.log(`${now.format()} – Device ${device.name} turned ON`);
        }

        if (!shouldBeOn && device.status === 'on') {
            device.status = 'off';
            device.last_turn_off = new Date();
            /*  ⬇️  reset one-shot schedule  */
            device.startTime = null;
            device.endTime = null;
            await device.save();
            console.log(`${now.format()} – ${device.name} turned OFF & schedule cleared`);
        }
    }
}

/* fallback for devices with only start OR end time */
async function oneMinuteTrigger(device, now, startObj, endObj) {
    const h = now.hour(), m = now.minute();

    if (startObj && startObj.h === h && startObj.m === m) {
        device.status = 'on';
        device.last_turn_on = new Date();
        await device.save();
        console.log(`${now.format()} – Device ${device.name} turned ON (single startTime)`);
    }

    if (endObj && endObj.h === h && endObj.m === m) {
        device.status = 'off';
        device.last_turn_off = new Date();
        await device.save();
        console.log(`${now.format()} – Device ${device.name} turned OFF (single endTime)`);
    }
}

/* ————————————————— cron registration ————————————————— */

cron.schedule('* * * * * *', () => {
    scheduleDevices().catch(console.error);
}, {
    timezone: ISRAEL_TZ,
});

module.exports = { scheduleDevices };
