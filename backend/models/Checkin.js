const mongoose = require("mongoose");

const checkInSchema = new mongoose.Schema(
  {
    habitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Habit",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    checkedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    localDate: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

checkInSchema.index(
  { habitId: 1, localDate: 1 },
  { unique: true }
);

module.exports = mongoose.model("CheckIn", checkInSchema);