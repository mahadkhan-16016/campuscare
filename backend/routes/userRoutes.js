// userRoutes.js - team management, admin only
const express = require("express");
const { protect, allow } = require("../middlewares/auth");
const u = require("../controllers/userController");

const router = express.Router();
router.use(protect, allow("admin")); // every route below needs an admin

router.get("/", u.getUsers);
router.post("/", u.createTechnician);
router.put("/:id/role", u.changeRole);
router.delete("/:id", u.deleteTechnician);

module.exports = router;
