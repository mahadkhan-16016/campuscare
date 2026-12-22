// add-complaints.js - adds 6 sample students with one complaint each. Run: node add-complaints.js
// It deletes NOTHING, and running it twice does not add the same complaint again.
require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Complaint = require("./models/Complaint");
const { findRule } = require("./middlewares/autoPriority");

// [student name, email, title, description, category, building, place]
const samples = [
  ["Hamza Ali", "hamza.sample@campus.com", "Computers not turning on in Lab 1", "Five computers do not get power. The extension board near the wall gives a spark.", "Electrical", "A", "Lab 1"],
  ["Ayesha Noor", "ayesha.sample@campus.com", "WiFi very slow in library", "Internet disconnects again and again, we cannot open research papers.", "Internet", "A", "Library"],
  ["Usman Tariq", "usman.sample@campus.com", "Projector not working in Lab 3", "The projector stays on a blue screen during the programming class.", "Electrical", "B", "Lab 3"],
  ["Fatima Zahra", "fatima.sample@campus.com", "Water leak in hostel washroom", "A pipe under the basin is leaking and the floor stays wet.", "Plumbing", "Hostel", "Washroom"],
  ["Bilawal Khan", "bilawal.sample@campus.com", "Broken chairs in classroom", "Four chairs have loose legs and students cannot sit on them.", "Furniture", "B", "Classroom"],
  ["Zainab Malik", "zainab.sample@campus.com", "Auditorium needs cleaning", "Wrappers and bottles were left under the seats after the seminar.", "Cleaning", "A", "Auditorium"],
];

async function addOne([name, email, title, description, category, block, room]) {
  // the password is random and never shown: these accounts only own the sample complaints
  const password = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
  const student = (await User.findOne({ email })) || (await User.create({ name, email, password }));
  if (await Complaint.findOne({ createdBy: student._id, title })) return console.log("Already there:", title);

  const rule = findRule(`${title} ${description}`);
  await Complaint.create({
    trackingId: `CC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    title, description, category, block, room,
    priority: rule.priority,
    deadline: Date.now() + rule.hours * 60 * 60 * 1000,
    createdBy: student._id,
    timeline: [{ status: "Submitted", note: "Complaint received" }],
  });
  console.log("Added:", title, `(${name}, ${rule.priority})`);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    for (const sample of samples) await addOne(sample); // one by one, so the order stays the same
  })
  .catch((error) => console.log("Failed:", error.message))
  .finally(() => mongoose.disconnect());
