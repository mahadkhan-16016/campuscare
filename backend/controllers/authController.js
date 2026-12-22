// authController.js - register, login and "who am I"
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// the token is a signed card that proves who the user is
function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

function sendUser(res, status, user) {
  res.status(status).json({
    token: createToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}

// POST /api/auth/register
function register(req, res, next) {
  const { name, email, password } = req.body || {};

  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Password must have at least 6 characters" });
  }

  bcrypt
    .hash(password, 10) // 10 = how strong the hashing is
    .then((hash) => User.create({ name, email, password: hash })) // role stays "student"
    .then((user) => sendUser(res, 201, user))
    .catch((error) => {
      if (error.code === 11000) {
        return res.status(409).json({ message: "This email is already registered" });
      }
      next(error);
    });
}

// POST /api/auth/login
function login(req, res, next) {
  const email = String(req.body?.email || "").toLowerCase().trim();
  const password = String(req.body?.password || "");

  User.findOne({ email })
    .then((user) => {
      if (!user) return res.status(401).json({ message: "Wrong email or password" });

      return bcrypt.compare(password, user.password).then((isMatch) => {
        if (!isMatch) return res.status(401).json({ message: "Wrong email or password" });
        sendUser(res, 200, user);
      });
    })
    .catch(next);
}

// GET /api/auth/me - the newest name and role of the logged in user
function me(req, res) {
  res.status(200).json(req.user);
}

module.exports = { register, login, me };
