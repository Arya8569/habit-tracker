const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

const getDayOrdinal = (dateString) => {
  if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return Math.floor(date.getTime() / DAY_IN_MILLISECONDS);
};

export const calculateStreaks = (completedDates = [], todayStr) => {
  const completedDays = new Set(
    (Array.isArray(completedDates) ? completedDates : [])
      .map(getDayOrdinal)
      .filter((day) => day !== null),
  );
  const sortedDays = [...completedDays].sort((a, b) => a - b);
  const today = getDayOrdinal(todayStr);
  const completedToday = today !== null && completedDays.has(today);

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDay = null;

  for (const day of sortedDays) {
    runningStreak = day === previousDay + 1 ? runningStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, runningStreak);
    previousDay = day;
  }

  let currentStreak = 0;
  if (today !== null) {
    let streakDay = completedToday ? today : today - 1;
    while (completedDays.has(streakDay)) {
      currentStreak += 1;
      streakDay -= 1;
    }
  }

  return { currentStreak, longestStreak, completedToday };
};
