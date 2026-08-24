const Habit = require("../models/Habit");
const User = require("../models/User");
const CheckIn = require("../models/Checkin");

const {
  getTodayLocalDate,
  getLocalDate,
} = require("../utils/localday");

const createCheckIn = async (req, res) => {
  try {
    const { habitId } = req.params;
    const { date } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const habit = await Habit.findOne({
      _id: habitId,
      userId: req.user.userId,
    });

    if (!habit) {
      return res.status(404).json({
        message: "Habit not found",
      });
    }

    if (!date) {
      return res.status(400).json({
        message: "Date is required",
      });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (!dateRegex.test(date)) {
      return res.status(400).json({
        message: "Date must be in YYYY-MM-DD format",
      });
    }

    const today = getTodayLocalDate(
      user.timezone
    );

    if (date > today) {
      return res.status(400).json({
        message: "Cannot check in for a future date",
      });
    }

    const habitCreationDate = getLocalDate(
      habit.createdAt,
      user.timezone
    );

    if (date < habitCreationDate) {
      return res.status(400).json({
        message:
          "Cannot check in before the habit was created",
      });
    }

    const existingCheckIn = await CheckIn.findOne({
      habitId,
      userId: req.user.userId,
      localDate: date,
    });

    if (existingCheckIn) {
      return res.status(409).json({
        message: "Already checked in for this day",
      });
    }

    const checkIn = await CheckIn.create({
      habitId,
      userId: req.user.userId,
      checkedAt: new Date(),
      localDate: date,
    });

    res.status(201).json({
      message: "Check-in successful",
      checkIn,
    });
  } catch (error) {
    console.error(
      "CREATE CHECK-IN ERROR:",
      error
    );

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Already checked in for this day",
      });
    }

    res.status(500).json({
      message:
        error.message || "Server error",
    });
  }
};

const getCheckIns = async (req, res) => {
  try {
    const { habitId } = req.params;

    const habit = await Habit.findOne({
      _id: habitId,
      userId: req.user.userId,
    });

    if (!habit) {
      return res.status(404).json({
        message: "Habit not found",
      });
    }

    const checkIns = await CheckIn.find({
      habitId,
      userId: req.user.userId,
    }).sort({
      localDate: -1,
    });

    res.status(200).json({
      checkIns,
    });
  } catch (error) {
    console.error(
      "GET CHECKINS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createCheckIn,
  getCheckIns,
};