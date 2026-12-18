const CHART_CENTER = 100;
const CHART_RADIUS = 70;
const CHART_CIRCUMFERENCE = 2 * Math.PI * CHART_RADIUS;
const FALLBACK_COLOR = "#10b981";
const PENDING_COLOR = "#e5e7eb";

const formatPercent = (value) =>
  `${Number.isInteger(value) ? value : value.toFixed(1)}%`;

function HabitPieChart({ habits, todayStr }) {
  const totalHabits = habits.length;
  const entries = habits.map((habit, index) => {
    const completedToday =
      Boolean(habit.completedToday) ||
      (Array.isArray(habit.completedDates) &&
        habit.completedDates.includes(todayStr));

    return {
      id: habit._id ?? `${habit.name}-${index}`,
      name: habit.name || "Untitled habit",
      color: habit.color || FALLBACK_COLOR,
      completedToday,
    };
  });
  const completedTodayCount = entries.filter(
    (habit) => habit.completedToday,
  ).length;
  const dailyProgressPercent = totalHabits
    ? Math.round((completedTodayCount / totalHabits) * 100)
    : 0;
  const slicePercent = totalHabits ? 100 / totalHabits : 0;
  const sliceLength = totalHabits
    ? CHART_CIRCUMFERENCE / totalHabits
    : 0;

  return (
    <section className="habit-chart-panel" aria-labelledby="habit-chart-title">
      <div className="habit-chart-heading">
        <div>
          <h2 id="habit-chart-title">Today&apos;s Progress</h2>
          <p>Completed habits today</p>
        </div>
        <span className="habit-chart-total-label">
          {completedTodayCount}/{totalHabits} completed
        </span>
      </div>

      <div className="habit-chart-layout">
        <div className="habit-chart-visual">
          <svg
            aria-labelledby="habit-chart-svg-title habit-chart-svg-description"
            className="habit-chart-svg"
            role="img"
            viewBox="0 0 200 200"
          >
            <title id="habit-chart-svg-title">Today&apos;s habit progress</title>
            <desc id="habit-chart-svg-description">
              {completedTodayCount} of {totalHabits} habits completed today.
            </desc>

            {totalHabits === 0 ? (
              <circle
                className="habit-chart-empty-ring"
                cx={CHART_CENTER}
                cy={CHART_CENTER}
                r={CHART_RADIUS}
              />
            ) : totalHabits === 1 ? (
              <circle
                className={`habit-chart-slice${entries[0].completedToday ? "" : " is-pending"}`}
                cx={CHART_CENTER}
                cy={CHART_CENTER}
                r={CHART_RADIUS}
                stroke={
                  entries[0].completedToday
                    ? entries[0].color
                    : PENDING_COLOR
                }
                transform={`rotate(-90 ${CHART_CENTER} ${CHART_CENTER})`}
              >
                <title>{`${entries[0].name}: ${entries[0].completedToday ? "Done · 100%" : "Pending · 0%"}`}</title>
              </circle>
            ) : (
              entries.map((habit, index) => (
                <circle
                  className={`habit-chart-slice${habit.completedToday ? "" : " is-pending"}`}
                  cx={CHART_CENTER}
                  cy={CHART_CENTER}
                  key={habit.id}
                  r={CHART_RADIUS}
                  stroke={habit.completedToday ? habit.color : PENDING_COLOR}
                  strokeDasharray={`${sliceLength} ${CHART_CIRCUMFERENCE - sliceLength}`}
                  strokeDashoffset={-index * sliceLength}
                  transform={`rotate(-90 ${CHART_CENTER} ${CHART_CENTER})`}
                >
                  <title>{`${habit.name}: ${habit.completedToday ? `Done · ${formatPercent(slicePercent)}` : "Pending · 0%"}`}</title>
                </circle>
              ))
            )}

            <text
              className="habit-chart-center-total"
              dominantBaseline="central"
              textAnchor="middle"
              x={CHART_CENTER}
              y={CHART_CENTER - 5}
            >
              {dailyProgressPercent}%
            </text>
            <text
              className="habit-chart-center-caption"
              dominantBaseline="central"
              textAnchor="middle"
              x={CHART_CENTER}
              y={CHART_CENTER + 18}
            >
              complete
            </text>
          </svg>
          {totalHabits === 0 && (
            <p className="habit-chart-empty-label">
              Add a habit to track today&apos;s progress
            </p>
          )}
        </div>

        <ul className="habit-chart-legend">
          {totalHabits === 0 ? (
            <li className="habit-chart-legend-empty">No habits yet</li>
          ) : (
            entries.map((habit) => {
              return (
                <li className="habit-chart-legend-item" key={habit.id}>
                  <span
                    aria-hidden="true"
                    className="habit-chart-swatch"
                    style={{
                      backgroundColor: habit.completedToday
                        ? habit.color
                        : PENDING_COLOR,
                    }}
                  />
                  <span className="habit-chart-legend-name" title={habit.name}>
                    {habit.name}
                  </span>
                  <span className="habit-chart-legend-value">
                    {habit.completedToday
                      ? `Done · ${formatPercent(slicePercent)}`
                      : "Pending · 0%"}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </section>
  );
}

export default HabitPieChart;
