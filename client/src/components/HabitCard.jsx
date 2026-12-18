import { calculateStreaks } from "../utils/streak";
import "./HabitCard.css";

const getWeekdayLabel = (dateString) => {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(
    new Date(year, month - 1, day),
  );
};

function HabitCard({
  habit,
  todayStr,
  weekDates,
  busy = false,
  onToggle,
  onEdit,
  onDelete,
}) {
  const { currentStreak, longestStreak, completedToday } = calculateStreaks(
    habit.completedDates,
    todayStr,
  );
  const completedDates = new Set(habit.completedDates);

  return (
    <article
      className="habit-card"
      style={{ "--habit-color": habit.color }}
    >
      <header className="habit-card-header">
        <div className="habit-card-title">
          <span aria-hidden="true" className="habit-color-mark" />
          <div>
            <h2>{habit.name}</h2>
            <span className="habit-category">{habit.category}</span>
          </div>
        </div>
        <div className="habit-card-actions">
          <button
            aria-label={`Edit ${habit.name}`}
            className="icon-button"
            disabled={busy}
            onClick={() => onEdit(habit)}
            type="button"
          >
            Edit
          </button>
          <button
            aria-label={`Delete ${habit.name}`}
            className="icon-button icon-button-danger"
            disabled={busy}
            onClick={() => onDelete(habit)}
            type="button"
          >
            Delete
          </button>
        </div>
      </header>

      <div className="habit-streaks" aria-label="Habit streaks">
        <span className="streak-badge">
          <strong>{currentStreak}</strong> current
        </span>
        <span className="streak-badge">
          <strong>{longestStreak}</strong> longest
        </span>
      </div>

      <div className="habit-week" aria-label="Last seven days">
        {weekDates.map((date) => {
          const completed = completedDates.has(date);
          const isToday = date === todayStr;

          return (
            <div
              aria-label={`${date}: ${completed ? "completed" : "not completed"}`}
              className={`week-day${completed ? " is-complete" : ""}${isToday ? " is-today" : ""}`}
              key={date}
              title={`${getWeekdayLabel(date)} ${date}`}
            >
              <span className="week-day-label">{getWeekdayLabel(date)}</span>
              <span aria-hidden="true" className="week-day-dot" />
            </div>
          );
        })}
      </div>

      <button
        className={`habit-toggle${completedToday ? " is-complete" : ""}`}
        disabled={busy}
        onClick={() => onToggle(habit, todayStr)}
        type="button"
      >
        {completedToday ? "Completed today" : "Mark done today"}
      </button>
    </article>
  );
}

export default HabitCard;
