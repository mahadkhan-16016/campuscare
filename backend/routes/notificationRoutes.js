// notificationRoutes.js - the bell
const express = require("express");
const { protect } = require("../middlewares/auth");
const n = require("../controllers/notificationController");

const router = express.Router();

router.get("/", protect, n.getNotifications);
router.put("/read", protect, n.markRead);

module.exports = router;
