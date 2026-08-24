const {
  getLocalDate,
  getTodayLocalDate,
} = require("./utils/localday");

console.log(
  getLocalDate(
    "2026-03-10T14:30:00Z",
    "Asia/Kolkata"
  )
);

console.log(
  getLocalDate(
    "2026-03-11T21:30:00Z",
    "Asia/Kolkata"
  )
);

console.log(
  getTodayLocalDate("Asia/Kolkata")
);