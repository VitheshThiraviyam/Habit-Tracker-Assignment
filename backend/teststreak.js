const { calculateStreaks } = require("./utils/streaks");

const result = calculateStreaks(
  [
    "2026-08-20",
    "2026-08-21",
    "2026-08-22",
    "2026-08-24",
  ],
  "2026-08-24"
);

console.log(result);