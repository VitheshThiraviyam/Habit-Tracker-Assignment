const parseDate = (dateString) => {
  const [year, month, day] = dateString
    .split("-")
    .map(Number);

  return new Date(
    Date.UTC(year, month - 1, day)
  );
};

const calculateStreaks = (dates, today) => {
  if (!dates || dates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
    };
  }

  const uniqueDates = [...new Set(dates)].sort();

  let longestStreak = 1;
  let run = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const previous = parseDate(uniqueDates[i - 1]);
    const current = parseDate(uniqueDates[i]);

    const difference =
      (current - previous) /
      (1000 * 60 * 60 * 24);

    if (difference === 1) {
      run++;
      longestStreak = Math.max(
        longestStreak,
        run
      );
    } else {
      run = 1;
    }
  }

  const todayDate = parseDate(today);

  const todayExists = uniqueDates.includes(today);

  const yesterdayDate = new Date(todayDate);

  yesterdayDate.setUTCDate(
    yesterdayDate.getUTCDate() - 1
  );

  const yesterday = [
    yesterdayDate.getUTCFullYear(),
    String(
      yesterdayDate.getUTCMonth() + 1
    ).padStart(2, "0"),
    String(
      yesterdayDate.getUTCDate()
    ).padStart(2, "0"),
  ].join("-");

  let currentStreak = 0;

  if (todayExists) {
    currentStreak = 1;

    let currentDate = todayDate;

    while (true) {
      currentDate.setUTCDate(
        currentDate.getUTCDate() - 1
      );

      const dateString = [
        currentDate.getUTCFullYear(),
        String(
          currentDate.getUTCMonth() + 1
        ).padStart(2, "0"),
        String(
          currentDate.getUTCDate()
        ).padStart(2, "0"),
      ].join("-");

      if (!uniqueDates.includes(dateString)) {
        break;
      }

      currentStreak++;
    }
  } else if (uniqueDates.includes(yesterday)) {
    currentStreak = 1;

    let currentDate = yesterdayDate;

    while (true) {
      currentDate.setUTCDate(
        currentDate.getUTCDate() - 1
      );

      const dateString = [
        currentDate.getUTCFullYear(),
        String(
          currentDate.getUTCMonth() + 1
        ).padStart(2, "0"),
        String(
          currentDate.getUTCDate()
        ).padStart(2, "0"),
      ].join("-");

      if (!uniqueDates.includes(dateString)) {
        break;
      }

      currentStreak++;
    }
  }

  return {
    currentStreak,
    longestStreak,
  };
};

module.exports = {
  calculateStreaks,
};