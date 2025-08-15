const Notification = require("./notification.model");

async function createNotification(userId, message) {
  return  Notification.create({ user: userId, message });
}

async function getUserNotifications(userId) {
  return  Notification.find({ user: userId }).sort({ date: -1 });
}

module.exports = { createNotification, getUserNotifications };