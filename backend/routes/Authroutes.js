const express = require("express");

const authMiddleware = require("../middleware/Authmiddleware");

const {
  register,
  login,
  getProfile,
  getToday,
} = require("../controllers/Authcontroller");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get(
  "/profile",
  authMiddleware,
  getProfile
);

router.get(
  "/today",
  authMiddleware,
  getToday
);

module.exports = router;