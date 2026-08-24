const express = require("express");

const {
  createCheckIn,
  getCheckIns,
} = require("../controllers/Checkincontroller");

const authMiddleware = require("../middleware/Authmiddleware");

const router = express.Router();

router.post(
  "/:habitId",
  authMiddleware,
  createCheckIn
);

router.get(
  "/:habitId",
  authMiddleware,
  getCheckIns
);

module.exports = router;