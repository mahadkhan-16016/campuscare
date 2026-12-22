// Complaint.js - the shape of one complaint document in MongoDB
const mongoose = require("mongoose");

const CATEGORIES = ["Electrical", "Plumbing", "Furniture", "Internet", "Cleaning", "Other"];
const BLOCKS = ["A", "B", "Hostel"]; // Academic Block A, Academic Block B, Hostel & Auditorium
const STATUSES = ["Submitted", "Assigned", "In Progress", "Resolved"];

const complaintSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true }, // e.g. CF-7K2M9Q
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 80 },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: 500 },
    category: { type: String, enum: CATEGORIES, required: [true, "Category is required"] },
    block: { type: String, enum: BLOCKS, required: [true, "Building is required"] },
    room: { type: String, required: [true, "Room or place is required"], trim: true, maxlength: 30 },

    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Low" },
    deadline: { type: Date, required: true },
    escalated: { type: Boolean, default: false }, // true after the deadline was missed
    status: { type: String, enum: STATUSES, default: "Submitted" },
    technician: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    assignedTo: { type: String, default: "" }, // the technician's name, to show it quickly
    resolvedAt: { type: Date, default: null },

    // photos are small compressed images saved as text (base64 data URL)
    photo: { type: String, default: "" },
    afterPhoto: { type: String, default: "" },

    // every status change is saved here, this builds the timeline
    timeline: [{ status: String, note: String, date: { type: Date, default: Date.now } }],

    // the conversation between the student and the staff
    comments: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        name: String,
        role: String,
        text: { type: String, maxlength: 300 },
        date: { type: Date, default: Date.now },
      },
    ],

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    supporters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // who pressed Me Too
    supportCount: { type: Number, default: 0 },
    rating: { type: Number, min: 1, max: 5, default: null },
  },
  { timestamps: true }
);

const Complaint = mongoose.model("Complaint", complaintSchema);
Complaint.CATEGORIES = CATEGORIES;
Complaint.BLOCKS = BLOCKS;
Complaint.STATUSES = STATUSES;

module.exports = Complaint;
