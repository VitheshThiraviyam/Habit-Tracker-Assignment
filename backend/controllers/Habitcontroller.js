const Habit = require("../models/Habit");
const User = require("../models/User");
const CheckIn = require("../models/Checkin");

const {
  getTodayLocalDate,
} = require("../utils/localday");

const {
  calculateStreaks,
} = require("../utils/streaks");

const createHabit = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Habit name is required",
      });
    }

    const habit = await Habit.create({
      name: name.trim(),
      description: description
        ? description.trim()
        : "",
      userId: req.user.userId,
    });

    res.status(201).json({
      message: "Habit created successfully",
      habit,
    });
  } catch (error) {
    console.error("CREATE HABIT ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getHabits = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const habits = await Habit.find({
      userId: req.user.userId,
    }).sort({
      createdAt: -1,
    });

    const today = getTodayLocalDate(
      user.timezone
    );

    const habitsWithStreaks = await Promise.all(
      habits.map(async (habit) => {
        const checkIns = await CheckIn.find({
          habitId: habit._id,
          userId: req.user.userId,
        }).select("localDate");

        const dates = checkIns.map(
          (checkIn) => checkIn.localDate
        );

        const {
          currentStreak,
          longestStreak,
        } = calculateStreaks(
          dates,
          today
        );

        return {
          ...habit.toObject(),
          currentStreak,
          longestStreak,
          completedToday: dates.includes(today),
        };
      })
    );

    res.status(200).json({
      habits: habitsWithStreaks,
    });
  } catch (error) {
    console.error("GET HABITS ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!habit) {
      return res.status(404).json({
        message: "Habit not found",
      });
    }

    res.status(200).json({
      habit,
    });
  } catch (error) {
    console.error("GET HABIT ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getHabitDetails = async (req, res) => {
  try {
    const user = await User.findById(
      req.user.userId
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!habit) {
      return res.status(404).json({
        message: "Habit not found",
      });
    }

    const checkIns = await CheckIn.find({
      habitId: habit._id,
      userId: req.user.userId,
    }).sort({
      localDate: -1,
    });

    const dates = checkIns.map(
      (checkIn) => checkIn.localDate
    );

    const today = getTodayLocalDate(
      user.timezone
    );

    const {
      currentStreak,
      longestStreak,
    } = calculateStreaks(
      dates,
      today
    );

    res.status(200).json({
      habit: {
        ...habit.toObject(),
        currentStreak,
        longestStreak,
        completedToday: dates.includes(today),
      },
      checkIns,
    });
  } catch (error) {
    console.error(
      "GET HABIT DETAILS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

const updateHabit = async (req, res) => {
  try {
    const { name, description } = req.body;

    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!habit) {
      return res.status(404).json({
        message: "Habit not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Habit name cannot be empty",
        });
      }

      habit.name = name.trim();
    }

    if (description !== undefined) {
      habit.description =
        description.trim();
    }

    await habit.save();

    res.status(200).json({
      message: "Habit updated successfully",
      habit,
    });
  } catch (error) {
    console.error(
      "UPDATE HABIT ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!habit) {
      return res.status(404).json({
        message: "Habit not found",
      });
    }

    await CheckIn.deleteMany({
      habitId: habit._id,
      userId: req.user.userId,
    });

    await Habit.deleteOne({
      _id: habit._id,
    });

    res.status(200).json({
      message: "Habit deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE HABIT ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createHabit,
  getHabits,
  getHabit,
  getHabitDetails,
  updateHabit,
  deleteHabit,
};