// authRoutes.js - connects the login URLs to their functions
const express = require("express");
const { protect } = require("../middlewares/auth");
const { register, login, me } = require("../controllers/authController");

const { moderateName } = require("../middlewares/moderate");
const { limitLogin } = require("../middlewares/security");

const router = express.Router();

router.post("/register", moderateName, register);
router.post("/login", limitLogin, login);
router.get("/me", protect, me);

module.exports = router;
