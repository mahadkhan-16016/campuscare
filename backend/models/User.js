// User.js - the shape of one user document in MongoDB
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // two accounts cannot share one email
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true }, // stored as a hash, never as plain text
    role: { type: String, enum: ["student", "technician", "admin"], default: "student" },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("User", userSchema);
