const express = require("express");

const {
  createHabit,
  getHabits,
  getHabit,
  getHabitDetails,
  updateHabit,
  deleteHabit,
} = require("../controllers/Habitcontroller");

const authMiddleware = require("../middleware/Authmiddleware");
const router = express.Router();

router.post("/", authMiddleware, createHabit);
router.get("/", authMiddleware, getHabits);
router.get("/:id/details", authMiddleware, getHabitDetails);
router.get("/:id", authMiddleware, getHabit);
router.put("/:id", authMiddleware, updateHabit);
router.delete("/:id", authMiddleware, deleteHabit);
module.exports = router;