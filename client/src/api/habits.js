const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/habits"
).replace(/\/+$/, "");

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  let data;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}.`,
    );
  }

  return data;
};

const jsonOptions = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const listHabits = () => request("");

export const createHabit = (habit) =>
  request("", jsonOptions("POST", habit));

export const updateHabit = (id, updates) =>
  request(`/${encodeURIComponent(id)}`, jsonOptions("PATCH", updates));

export const toggleHabitDate = (id, date) =>
  request(
    `/${encodeURIComponent(id)}/toggle`,
    jsonOptions("POST", { date }),
  );

export const deleteHabit = (id) =>
  request(`/${encodeURIComponent(id)}`, { method: "DELETE" });