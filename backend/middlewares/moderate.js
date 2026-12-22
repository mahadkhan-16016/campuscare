// moderate.js - custom middlewares for community guidelines and spam protection
const Complaint = require("../models/Complaint");
const { blockedReason, isCampusRelated } = require("../utils/moderation");

const MAX_PER_HOUR = 5;
const rejected = (res, reason) =>
  res.status(400).json({ message: `Rejected: ${reason} is not allowed. Please follow the community guidelines.` });

// runs before a new complaint is saved. A rejected complaint never reaches the database
function moderateComplaint(req, res, next) {
  const { title = "", description = "", room = "" } = req.body || {};

  const reason = blockedReason(`${title} . ${description} . ${room}`);
  if (reason) return rejected(res, reason);

  if (!isCampusRelated(`${title} ${description}`)) {
    return res.status(400).json({
      message: "Rejected: this does not look like a campus maintenance complaint. Say what is broken or dirty, for example: fan, water, wifi or chair.",
    });
  }
  next();
}

// spam protection: a student can send only a few complaints in one hour
function limitComplaints(req, res, next) {
  if (req.user.role !== "student") return next();

  Complaint.countDocuments({ createdBy: req.user.id, createdAt: { $gt: new Date(Date.now() - 3600000) } })
    .then((count) => {
      if (count >= MAX_PER_HOUR) {
        return res.status(429).json({ message: `You can send only ${MAX_PER_HOUR} complaints in one hour. Please try later.` });
      }
      next();
    })
    .catch(next);
}

// comments only need polite language
function moderateComment(req, res, next) {
  const reason = blockedReason(req.body?.text);
  if (reason) return rejected(res, reason);
  next();
}

// the name shown to others must be polite too
function moderateName(req, res, next) {
  const reason = blockedReason(req.body?.name);
  if (reason) return rejected(res, reason);
  next();
}

module.exports = { moderateComplaint, limitComplaints, moderateComment, moderateName };
