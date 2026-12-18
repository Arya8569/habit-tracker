import { calculateStreaks } from "../utils/streak";
import "./StatsBar.css";

function StatsBar({ habits, todayStr }) {
  const completedToday = habits.filter(
    (habit) => calculateStreaks(habit.completedDates, todayStr).completedToday,
  ).length;
  const bestActiveStreak = habits.reduce(
    (best, habit) =>
      Math.max(
        best,
        calculateStreaks(habit.completedDates, todayStr).currentStreak,
      ),
    0,
  );

  return (
    <section className="stats-bar" aria-label="Habit statistics">
      <article className="stats-card">
        <span className="stats-label">Total habits</span>
        <strong className="stats-value">{habits.length}</strong>
      </article>
      <article className="stats-card">
        <span className="stats-label">Completed today</span>
        <strong className="stats-value">
          {completedToday} <span className="stats-total">/ {habits.length}</span>
        </strong>
      </article>
      <article className="stats-card">
        <span className="stats-label">Best active streak</span>
        <strong className="stats-value">
          {bestActiveStreak} <span className="stats-total">days</span>
        </strong>
      </article>
    </section>
  );
}

export default StatsBar;
