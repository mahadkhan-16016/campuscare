// complaintController.js - all the work done on complaints (CRUD)
const crypto = require("crypto");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { findRule, findCategory } = require("../middlewares/autoPriority");
const { notify, adminIds } = require("../utils/notify");
const { escalateOverdue } = require("../utils/escalate");
const { photoError } = require("../utils/photo");

const LIGHT = "-photo -afterPhoto -comments"; // big or private fields are left out of lists

// makes an id like CC-7K2M9Q (confusing letters such as O, 0, I and 1 are left out)
function createTrackingId() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "CC-";
  for (let i = 0; i < 6; i++) id += letters[crypto.randomInt(letters.length)];
  return id;
}

// removes the big and private fields before sending a saved complaint
function light(complaint) {
  const data = complaint.toObject();
  delete data.photo;
  delete data.afterPhoto;
  delete data.comments;
  return data;
}

// the full view of one complaint. Visitors without login do not see photos or comments
function fullView(complaint, user) {
  if (user) return complaint.toObject();
  return light(complaint);
}

// is this user the admin, or the technician who got this job?
function isStaffOf(user, complaint) {
  return user.role === "admin" || (user.role === "technician" && String(complaint.technician) === user.id);
}

// GET /api/complaints?status=Submitted&block=A&search=fan
function getComplaints(req, res, next) {
  const { status, block, search } = req.query;
  const filter = {};
  if (status) filter.status = String(status);
  if (block) filter.block = String(block);
  if (search) {
    // escape special characters so the user's text is searched exactly as typed
    const safeSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } }, // "i" = ignore capital letters
      { trackingId: { $regex: safeSearch, $options: "i" } },
    ];
  }

  escalateOverdue()
    .then(() => Complaint.find(filter).select(LIGHT).sort({ createdAt: -1 }))
    .then((complaints) => res.status(200).json(complaints))
    .catch(next);
}

// GET /api/complaints/stats - numbers for the dashboard
function getStats(req, res, next) {
  escalateOverdue()
    .then(() => Complaint.find().select("status block deadline"))
    .then((complaints) => {
      const stats = { total: complaints.length, overdue: 0, openByBlock: {} };
      Complaint.STATUSES.forEach((status) => (stats[status] = 0));

      complaints.forEach((item) => {
        stats[item.status] += 1;
        if (item.status !== "Resolved") {
          stats.openByBlock[item.block] = (stats.openByBlock[item.block] || 0) + 1;
          if (item.deadline < new Date()) stats.overdue += 1;
        }
      });

      res.status(200).json(stats);
    })
    .catch(next);
}

// GET /api/complaints/analytics - charts for the admin
function getAnalytics(req, res, next) {
  Complaint.find()
    .select("status block category priority createdAt resolvedAt deadline rating assignedTo")
    .then((complaints) => {
      const count = (field) =>
        complaints.reduce((result, item) => {
          result[item[field]] = (result[item[field]] || 0) + 1;
          return result;
        }, {});

      const resolved = complaints.filter((item) => item.status === "Resolved" && item.resolvedAt);
      const onTime = resolved.filter((item) => item.resolvedAt <= item.deadline);
      const rated = complaints.filter((item) => item.rating);
      const average = (list, value) => (list.length ? list.reduce((sum, item) => sum + value(item), 0) / list.length : 0);

      // the last 7 days: how many complaints came in, and how many were finished
      const day = (date) => new Date(date).toISOString().slice(0, 10);
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const key = day(Date.now() - i * 86400000);
        days.push({
          date: key,
          created: complaints.filter((item) => day(item.createdAt) === key).length,
          resolved: resolved.filter((item) => day(item.resolvedAt) === key).length,
        });
      }

      const workers = {};
      complaints.filter((item) => item.assignedTo).forEach((item) => {
        const worker = (workers[item.assignedTo] ||= { name: item.assignedTo, open: 0, resolved: 0 });
        worker[item.status === "Resolved" ? "resolved" : "open"] += 1;
      });

      res.status(200).json({
        total: complaints.length,
        byStatus: count("status"),
        byCategory: count("category"),
        byBlock: count("block"),
        byPriority: count("priority"),
        averageHours: Number(average(resolved, (item) => (item.resolvedAt - item.createdAt) / 3600000).toFixed(1)),
        onTimePercent: resolved.length ? Math.round((onTime.length / resolved.length) * 100) : null,
        averageRating: Number(average(rated, (item) => item.rating).toFixed(1)),
        days,
        workers: Object.values(workers),
      });
    })
    .catch(next);
}

// POST /api/complaints/suggest - the smart assistant reads the text while the student types
function suggest(req, res) {
  const text = `${req.body?.title || ""} ${req.body?.description || ""}`;
  const rule = findRule(text);
  res.status(200).json({ category: findCategory(text), priority: rule.priority, hours: rule.hours });
}

// GET /api/complaints/similar?block=A&title=fan noise - finds possible duplicates
function getSimilar(req, res, next) {
  const block = String(req.query.block || "");
  const words = String(req.query.title || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !["the", "not", "and", "for", "from"].includes(word));

  if (!block || words.length === 0) return res.status(200).json([]);

  Complaint.find({ block, status: { $ne: "Resolved" } })
    .select(LIGHT)
    .then((complaints) => {
      const matches = complaints.filter((item) => {
        const title = item.title.toLowerCase();
        return words.some((word) => title.includes(word));
      });
      res.status(200).json(matches.slice(0, 3));
    })
    .catch(next);
}

// GET /api/complaints/track/:trackingId - one complaint with everything
function trackComplaint(req, res, next) {
  Complaint.findOne({ trackingId: req.params.trackingId.toUpperCase() })
    .then((complaint) => {
      if (!complaint) return res.status(404).json({ message: "No complaint has this tracking ID" });
      res.status(200).json(fullView(complaint, req.user));
    })
    .catch(next);
}

// POST /api/complaints - create (priority and deadline come from autoPriority)
function createComplaint(req, res, next) {
  const { title, description, category, block, room, photo } = req.body || {};
  const problem = photoError(photo);
  if (problem) return res.status(400).json({ message: problem });

  Complaint.create({
    title,
    description,
    category,
    block,
    room,
    photo: photo || "",
    trackingId: createTrackingId(),
    priority: req.priority,
    deadline: req.deadline,
    createdBy: req.user.id,
    timeline: [{ status: "Submitted", note: "Complaint received" }],
  })
    .then((complaint) =>
      adminIds()
        .then((ids) => notify(ids, `New complaint: ${complaint.title}`, complaint.trackingId, req.user.id))
        .then(() => res.status(201).json(light(complaint)))
    )
    .catch(next);
}

// PUT /api/complaints/:id/status
// admin: Submitted -> Assigned (chooses a technician)
// technician or admin: Assigned -> In Progress -> Resolved
function updateStatus(req, res, next) {
  const { status, technicianId, afterPhoto } = req.body || {};
  const problem = photoError(afterPhoto);
  if (problem) return res.status(400).json({ message: problem });

  const nextStep = { Submitted: "Assigned", Assigned: "In Progress", "In Progress": "Resolved" };

  Complaint.findById(req.params.id)
    .then((complaint) => {
      if (!complaint) return res.status(404).json({ message: "Complaint not found" });
      if (nextStep[complaint.status] !== status) {
        return res.status(400).json({ message: `Cannot change ${complaint.status} to ${status}` });
      }

      const save = (note) => {
        complaint.status = status;
        complaint.timeline.push({ status, note });
        return complaint
          .save({ validateModifiedOnly: true })
          .then((saved) =>
            notify([saved.createdBy, saved.technician, ...saved.supporters], `${saved.title}: ${status}`, saved.trackingId, req.user.id).then(
              () => res.status(200).json(light(saved))
            )
          );
      };

      if (status === "Assigned") {
        if (req.user.role !== "admin") return res.status(403).json({ message: "Only an admin can assign work" });
        if (!technicianId) return res.status(400).json({ message: "Please choose a technician" });

        return User.findOne({ _id: technicianId, role: "technician" }).then((worker) => {
          if (!worker) return res.status(400).json({ message: "Technician not found" });
          complaint.technician = worker._id;
          complaint.assignedTo = worker.name;
          return save(`Assigned to ${worker.name}`);
        });
      }

      if (!isStaffOf(req.user, complaint)) {
        return res.status(403).json({ message: "This job belongs to another technician" });
      }
      if (status === "Resolved") {
        complaint.resolvedAt = new Date();
        if (afterPhoto) complaint.afterPhoto = afterPhoto;
        return save("Problem has been fixed");
      }
      return save(`${req.user.name} started the work`);
    })
    .catch(next);
}

// POST /api/complaints/:id/comments
function addComment(req, res, next) {
  const text = String(req.body?.text || "").trim();
  if (!text || text.length > 300) return res.status(400).json({ message: "Write a comment of 1 to 300 characters" });

  Complaint.findById(req.params.id)
    .then((complaint) => {
      if (!complaint) return res.status(404).json({ message: "Complaint not found" });

      const involved =
        isStaffOf(req.user, complaint) ||
        String(complaint.createdBy) === req.user.id ||
        complaint.supporters.some((id) => String(id) === req.user.id);
      if (!involved) return res.status(403).json({ message: "Press Me Too first to join this conversation" });

      complaint.comments.push({ author: req.user.id, name: req.user.name, role: req.user.role, text });

      return complaint.save({ validateModifiedOnly: true }).then((saved) =>
        adminIds()
          .then((ids) =>
            notify([saved.createdBy, saved.technician, ...ids], `${req.user.name} commented on: ${saved.title}`, saved.trackingId, req.user.id)
          )
          .then(() => res.status(201).json(saved.comments))
      );
    })
    .catch(next);
}

// PUT /api/complaints/:id/support - the Me Too button
function supportComplaint(req, res, next) {
  // the filter finds the complaint only if this user has not supported it yet
  Complaint.findOneAndUpdate(
    {
      _id: req.params.id,
      createdBy: { $ne: req.user.id },
      supporters: { $ne: req.user.id },
      status: { $ne: "Resolved" },
    },
    { $inc: { supportCount: 1 }, $push: { supporters: req.user.id } },
    { returnDocument: "after" } // give back the updated document
  )
    .then((complaint) => {
      if (!complaint) {
        return res.status(400).json({ message: "You cannot support this complaint (own, resolved or already supported)" });
      }
      res.status(200).json(light(complaint));
    })
    .catch(next);
}

// PUT /api/complaints/:id/rating - the student rates the finished repair
function rateComplaint(req, res, next) {
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be from 1 to 5" });
  }

  Complaint.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.user.id, status: "Resolved", rating: null },
    { rating },
    { returnDocument: "after" }
  )
    .then((complaint) => {
      if (!complaint) {
        return res.status(400).json({ message: "You can rate only your own resolved complaint, one time" });
      }
      res.status(200).json(light(complaint));
    })
    .catch(next);
}

// DELETE /api/complaints/:id - admin only
function deleteComplaint(req, res, next) {
  Complaint.findByIdAndDelete(req.params.id)
    .then((complaint) => {
      if (!complaint) return res.status(404).json({ message: "Complaint not found" });
      res.status(200).json({ message: "Complaint deleted", id: complaint._id });
    })
    .catch(next);
}

module.exports = {
  getComplaints,
  getStats,
  getAnalytics,
  suggest,
  getSimilar,
  trackComplaint,
  createComplaint,
  updateStatus,
  addComment,
  supportComplaint,
  rateComplaint,
  deleteComplaint,
};
