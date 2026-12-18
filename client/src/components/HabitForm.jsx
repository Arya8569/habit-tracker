import { useState } from "react";
import "./HabitForm.css";

const categories = [
  "Health",
  "Learning",
  "Fitness",
  "Mindfulness",
  "Other",
];

const createInitialValues = (habit) => ({
  name: habit?.name ?? "",
  category: habit?.category ?? "Other",
  color: habit?.color ?? "#10b981",
});

function HabitForm({ habit, onSubmit, onCancel, saving = false }) {
  const [values, setValues] = useState(() => createInitialValues(habit));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const saved = await onSubmit({
      name: values.name.trim(),
      category: values.category,
      color: values.color,
    });

    if (saved && !habit) {
      setValues(createInitialValues());
    }
  };

  return (
    <form className="habit-form" onSubmit={handleSubmit}>
      <div className="habit-form-heading">
        <div>
          <h2>{habit ? "Edit habit" : "Create a habit"}</h2>
          <p>Small steps add up over time.</p>
        </div>
      </div>

      <label className="form-field form-name">
        <span>Habit name</span>
        <input
          autoComplete="off"
          maxLength={80}
          name="name"
          onChange={handleChange}
          placeholder="e.g. Read for 15 minutes"
          required
          value={values.name}
        />
      </label>

      <label className="form-field">
        <span>Category</span>
        <select
          name="category"
          onChange={handleChange}
          value={values.category}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="form-field form-color">
        <span>Color</span>
        <input
          aria-label="Habit color"
          name="color"
          onChange={handleChange}
          type="color"
          value={values.color}
        />
      </label>

      <div className="habit-form-actions">
        {habit && (
          <button
            className="button button-quiet"
            disabled={saving}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        )}
        <button className="button button-primary" disabled={saving} type="submit">
          {saving ? "Saving..." : habit ? "Save changes" : "Add habit"}
        </button>
      </div>
    </form>
  );
}

export default HabitForm;
