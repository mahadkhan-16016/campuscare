// complaintRoutes.js - connects the complaint URLs to their functions
const express = require("express");
const { protect, optionalUser, allow } = require("../middlewares/auth");
const { autoPriority } = require("../middlewares/autoPriority");
const { moderateComplaint, limitComplaints, moderateComment } = require("../middlewares/moderate");
const c = require("../controllers/complaintController");

const router = express.Router();

// everyone
router.get("/", c.getComplaints);
router.get("/stats", c.getStats);
router.get("/track/:trackingId", optionalUser, c.trackComplaint);

// logged in users
router.get("/similar", protect, c.getSimilar);
router.post("/suggest", protect, c.suggest);
router.post("/", protect, limitComplaints, moderateComplaint, autoPriority, c.createComplaint);
router.post("/:id/comments", protect, moderateComment, c.addComment);
router.put("/:id/support", protect, c.supportComplaint);
router.put("/:id/rating", protect, c.rateComplaint);

// staff
router.put("/:id/status", protect, allow("admin", "technician"), c.updateStatus);

// admin only
router.get("/analytics", protect, allow("admin"), c.getAnalytics);
router.delete("/:id", protect, allow("admin"), c.deleteComplaint);

module.exports = router;
