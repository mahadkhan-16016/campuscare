// notificationController.js - the bell
const Notification = require("../models/Notification");

// GET /api/notifications - my newest 20 messages
function getNotifications(req, res, next) {
  Promise.all([
    Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20),
    Notification.countDocuments({ user: req.user.id, read: false }),
  ])
    .then(([items, unread]) => res.status(200).json({ items, unread }))
    .catch(next);
}

// PUT /api/notifications/read - mark all as read
function markRead(req, res, next) {
  Notification.updateMany({ user: req.user.id, read: false }, { read: true })
    .then(() => res.status(200).json({ unread: 0 }))
    .catch(next);
}

module.exports = { getNotifications, markRead };
