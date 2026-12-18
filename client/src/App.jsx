import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createHabit,
  deleteHabit,
  listHabits,
  toggleHabitDate,
  updateHabit,
} from "./api/habits";
import HabitCard from "./components/HabitCard";
import HabitForm from "./components/HabitForm";
import HabitPieChart from "./components/HabitPieChart";
import StreakFire from "./components/StreakFire";
import StatsBar from "./components/StatsBar";
import "./App.css";

const getDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const shiftDateString = (dateString, offset) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + offset);
  return getDateString(date);
};

const calculateGlobalStreak = (habits, todayStr) => {
  const completedDates = new Set(
    habits
      .flatMap((habit) =>
        Array.isArray(habit.completedDates) ? habit.completedDates : [],
      )
      .filter(
        (date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date),
      ),
  );
  let dateToCheck = completedDates.has(todayStr)
    ? todayStr
    : shiftDateString(todayStr, -1);

  if (!completedDates.has(dateToCheck)) {
    return 0;
  }

  let streak = 0;
  while (completedDates.has(dateToCheck)) {
    streak += 1;
    dateToCheck = shiftDateString(dateToCheck, -1);
  }

  return streak;
};

const getWeekDates = (todayStr) => {
  const [year, month, day] = todayStr.split("-").map(Number);
  const today = new Date(year, month - 1, day);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 6 + index);
    return getDateString(date);
  });
};

const getErrorMessage = (error) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";

function App() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyHabitId, setBusyHabitId] = useState(null);
  const [editingHabit, setEditingHabit] = useState(null);
  const [error, setError] = useState("");
  const [todayStr, setTodayStr] = useState(() => getDateString());
  const weekDates = useMemo(() => getWeekDates(todayStr), [todayStr]);
  const globalStreak = useMemo(
    () => calculateGlobalStreak(habits, todayStr),
    [habits, todayStr],
  );

  const fetchHabits = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await listHabits();
      if (!Array.isArray(result)) {
        throw new Error("The server returned an invalid habits response.");
      }
      setHabits(result);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    listHabits()
      .then((result) => {
        if (!active) {
          return;
        }
        if (!Array.isArray(result)) {
          throw new Error("The server returned an invalid habits response.");
        }
        setHabits(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTodayStr(getDateString());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const handleSave = async (habitData) => {
    setSaving(true);
    setError("");

    try {
      if (editingHabit) {
        const updatedHabit = await updateHabit(editingHabit._id, habitData);
        setHabits((current) =>
          current.map((habit) =>
            habit._id === updatedHabit._id ? updatedHabit : habit,
          ),
        );
        setEditingHabit(null);
      } else {
        const createdHabit = await createHabit(habitData);
        setHabits((current) => [createdHabit, ...current]);
      }
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (habit, date) => {
    setBusyHabitId(habit._id);
    setError("");

    try {
      const updatedHabit = await toggleHabitDate(habit._id, date);
      setHabits((current) =>
        current.map((item) =>
          item._id === updatedHabit._id ? updatedHabit : item,
        ),
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyHabitId(null);
    }
  };

  const handleDelete = async (habit) => {
    setBusyHabitId(habit._id);
    setError("");

    try {
      await deleteHabit(habit._id);
      setHabits((current) =>
        current.filter((item) => item._id !== habit._id),
      );
      if (editingHabit?._id === habit._id) {
        setEditingHabit(null);
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyHabitId(null);
    }
  };

  return (
    <div className="app-page">
      <header className="app-header">
        <div className="app-header-content">
          <div className="app-header-copy">
            <div className="app-brand">
              <span aria-hidden="true" className="app-brand-mark" />
              <span>Habit tracker</span>
            </div>
            <h1>A little better, every day.</h1>
            <p>Build small routines. Celebrate showing up.</p>
          </div>
          <StreakFire streak={globalStreak} />
        </div>
      </header>

      <main className="app-content">
        {error && (
          <div className="status-banner error-banner" role="alert">
            <span>{error}</span>
            <button className="retry-button" onClick={fetchHabits} type="button">
              Try again
            </button>
          </div>
        )}

        {!loading && (
          <>
            <StatsBar habits={habits} todayStr={todayStr} />
          </>
        )}

        {loading ? (
          <div className="status-banner loading-banner" role="status">
            <span aria-hidden="true" className="loading-spinner" />
            Loading your habits...
          </div>
        ) : (
          <>
            <section className="dashboard-top-grid">
              <HabitForm
                key={editingHabit?._id ?? "new-habit"}
                habit={editingHabit}
                onCancel={() => setEditingHabit(null)}
                onSubmit={handleSave}
                saving={saving}
              />
              <HabitPieChart habits={habits} todayStr={todayStr} />
            </section>

            {habits.length > 0 ? (
              <section className="habit-section">
                <div className="section-heading">
                  <h2>Your habits</h2>
                  <span>{habits.length}</span>
                </div>
                <div className="habit-grid">
                  {habits.map((habit) => (
                    <HabitCard
                      busy={busyHabitId !== null}
                      habit={habit}
                      key={habit._id}
                      onDelete={handleDelete}
                      onEdit={setEditingHabit}
                      onToggle={handleToggle}
                      todayStr={todayStr}
                      weekDates={weekDates}
                    />
                  ))}
                </div>
              </section>
            ) : (
              !error && (
                <section className="empty-state">
                  <span aria-hidden="true" className="empty-state-icon">
                    +
                  </span>
                  <h2>Your habit list starts here</h2>
                  <p>Add one small action you want to make part of your day.</p>
                </section>
              )
            )}
          </>
        )}
      </main>
      <footer className="app-footer">Consistency over perfection.</footer>
    </div>
  );
}

export default App;
