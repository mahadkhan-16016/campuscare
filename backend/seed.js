// seed.js - fills the database with sample data. Run it with: npm run seed
// WARNING: it first deletes all old users and complaints.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Complaint = require("./models/Complaint");
const Notification = require("./models/Notification");
const { findRule } = require("./middlewares/autoPriority");

const HOUR = 60 * 60 * 1000;

// [trackingId, title, description, category, block, room, hoursAgo, status, supportCount]
const samples = [
  ["CC-DEMO22", "Sparks from the switch board", "Sparks come out when the lights are turned on.", "Electrical", "A", "Lab 1", 3, "Submitted", 1],
  ["CC-DEMO23", "Water leak near the stairs", "Water is on the floor and students can slip.", "Plumbing", "A", "Admin Block", 30, "Assigned", 1],
  ["CC-DEMO24", "Projector not working", "The projector does not turn on in lectures.", "Electrical", "B", "Classroom 3", 20, "In Progress", 0],
  ["CC-DEMO25", "Slow wifi in library", "Pages take a very long time to open.", "Internet", "A", "Library", 10, "Submitted", 1],
  ["CC-DEMO26", "Broken chairs", "Three chairs in the back row are broken.", "Furniture", "B", "Lab 3", 80, "Assigned", 0],
  ["CC-DEMO27", "Dustbin is missing", "There is no dustbin in the corridor.", "Cleaning", "A", "Common Room", 60, "Submitted", 0],
  ["CC-DEMO28", "Ceiling fan makes noise", "The fan is very loud during class.", "Electrical", "B", "Lab 4", 90, "Resolved", 1],
  ["CC-DEMO29", "Tap handle replaced", "The tap handle was loose.", "Plumbing", "Hostel", "Washroom", 120, "Resolved", 0],
];

function buildComplaint(row, ali, sara, worker) {
  const [trackingId, title, description, category, block, room, hoursAgo, status, supportCount] = row;
  const created = Date.now() - hoursAgo * HOUR;
  const rule = findRule(`${title} ${description}`);
  const steps = ["Submitted", "Assigned", "In Progress", "Resolved"];
  const notes = ["Complaint received", `Assigned to ${worker.name}`, `${worker.name} started the work`, "Problem has been fixed"];
  const reached = steps.indexOf(status);

  return {
    trackingId, title, description, category, block, room, status, supportCount,
    timeline: steps.slice(0, reached + 1).map((step, i) => ({ status: step, note: notes[i], date: created + i * HOUR })),
    technician: reached > 0 ? worker._id : null,
    assignedTo: reached > 0 ? worker.name : "",
    resolvedAt: status === "Resolved" ? created + 3 * HOUR : null,
    rating: trackingId === "CC-DEMO29" ? 5 : null,
    priority: rule.priority,
    deadline: created + rule.hours * HOUR,
    createdBy: ali._id,
    supporters: supportCount ? [sara._id] : [],
    createdAt: created,
  };
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => Promise.all([User.deleteMany(), Complaint.deleteMany(), Notification.deleteMany()]))
  .then(() => Promise.all([bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10), bcrypt.hash("student123", 10), bcrypt.hash("tech123", 10)]))
  .then(([adminHash, studentHash, techHash]) =>
    User.create([
      { name: "Campus Admin", email: "admin@campus.com", password: adminHash, role: "admin" },
      { name: "Ali Student", email: "ali@campus.com", password: studentHash },
      { name: "Sara Student", email: "sara@campus.com", password: studentHash },
      { name: "Bilal Technician", email: "bilal@campus.com", password: techHash, role: "technician" },
    ])
  )
  .then(([admin, ali, sara, bilal]) => Complaint.create(samples.map((row) => buildComplaint(row, ali, sara, bilal))))
  .then((complaints) => console.log(`Seed finished: 4 users and ${complaints.length} complaints added`))
  .catch((error) => console.log("Seed failed:", error.message))
  .finally(() => mongoose.disconnect());
