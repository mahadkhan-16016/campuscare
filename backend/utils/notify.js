// notify.js - creates notifications. A failed notification must never break the main request.
const Notification = require("../models/Notification");
const User = require("../models/User");

// sends one message to several users, but never to the person who did the action
function notify(userIds, text, trackingId, exceptId) {
  const unique = [...new Set(userIds.filter(Boolean).map(String))].filter((id) => id !== String(exceptId));
  if (unique.length === 0) return Promise.resolve();

  return Notification.insertMany(unique.map((user) => ({ user, text, trackingId }))).catch((error) =>
    console.log("Notification failed:", error.message)
  );
}

function adminIds() {
  return User.find({ role: "admin" }).distinct("_id");
}

module.exports = { notify, adminIds };
