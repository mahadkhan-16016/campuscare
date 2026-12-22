// userController.js - the admin manages the team
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const SAFE_FIELDS = "name email role createdAt"; // the password hash is never sent

// GET /api/users
function getUsers(req, res, next) {
  User.find()
    .select(SAFE_FIELDS)
    .sort({ createdAt: -1 })
    .then((users) => res.status(200).json(users))
    .catch(next);
}

// POST /api/users - the admin creates a technician account
function createTechnician(req, res, next) {
  const { name, email, password } = req.body || {};
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Password must have at least 6 characters" });
  }

  bcrypt
    .hash(password, 10)
    .then((hash) => User.create({ name, email, password: hash, role: "technician" }))
    .then((user) => res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role }))
    .catch(next);
}

// PUT /api/users/:id/role
function changeRole(req, res, next) {
  const { role } = req.body || {};
  if (!["student", "technician", "admin"].includes(role)) return res.status(400).json({ message: "Unknown role" });
  if (req.params.id === req.user.id) return res.status(400).json({ message: "You cannot change your own role" });

  User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: "after" })
    .select(SAFE_FIELDS)
    .then((user) => {
      if (!user) return res.status(404).json({ message: "User not found" });
      res.status(200).json(user);
    })
    .catch(next);
}

module.exports = { getUsers, createTechnician, changeRole };
