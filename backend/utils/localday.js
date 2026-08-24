const getLocalDate = (date, timezone) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
};

const getTodayLocalDate = (timezone) => {
  return getLocalDate(new Date(), timezone);
};

module.exports = {
  getLocalDate,
  getTodayLocalDate,
};