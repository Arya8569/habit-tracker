# Habit Tracker

A lightweight full-stack habit tracker for recording daily routines and seeing progress over time. Create habits by category and color, mark them complete for a local calendar date, and follow current and longest streaks.

## Features

- Create, edit, and delete habits with a name, category, and color.
- Toggle a habit's completion for today.
- View total habits, completions today, and the strongest active streak.
- See current and longest streaks and a seven-day completion strip on each habit.
- Use local calendar dates for daily completions and streak calculations.
- Receive loading, empty, and server-error feedback in the client.
- Pair the Create Habit form with the Today's Progress donut chart in a responsive 50/50 desktop grid. The chart uses equal slices per habit, colors completed slices with the exact habit color, and updates its percentage live.
- Show the global consecutive-day streak in the header with the scoped, animated Uiverse.io `StreakFire` badge. The component retains Admin12121's MIT License attribution.

## Technologies

- **Client:** React 19, Vite 8, JavaScript, and plain CSS.
- **Server:** Node.js, Express 5, and Mongoose 9.
- **Database:** MongoDB.
- **Supporting packages:** `cors`, `dotenv`, and `nodemon`.

## Application architecture

| Layer | Location | Responsibility |
| --- | --- | --- |
| User interface | `client/src/App.jsx`, `client/src/components/` | Loads and synchronizes habits, displays progress, and handles form and card actions. |
| Client API | `client/src/api/habits.js` | Sends fetch requests to the habit REST API and reports server errors. |
| HTTP API | `server/src/server.js`, `server/src/routes/`, `server/src/controllers/` | Configures Express, maps habit endpoints, and handles CRUD/toggle operations. |
| Domain logic | `server/src/utils/streak.js` | Formats local dates and calculates current and longest streaks. |
| Persistence | `server/src/models/Habit.js`, `server/src/config/db.js` | Defines the Mongoose Habit schema and connects to MongoDB. |

The API is mounted at `/api/habits` and provides:

| Method | Path | Action |
| --- | --- | --- |
| `GET` | `/api/habits` | List habits. |
| `POST` | `/api/habits` | Create a habit. |
| `PATCH` | `/api/habits/:id` | Update a habit. |
| `POST` | `/api/habits/:id/toggle` | Toggle a completion date (omitting `date` uses the server's local today). |
| `DELETE` | `/api/habits/:id` | Delete a habit. |

## Setup and installation

### Prerequisites

- Node.js and npm (use a Node.js release supported by the installed Vite version).
- A running MongoDB instance, either local or hosted.

Install dependencies in both app folders:

```sh
cd server
npm install

cd ../client
npm install
```

Create `server/.env` with a MongoDB connection string. For a local MongoDB instance:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/habit-tracker
```

For a hosted database, replace `MONGO_URI` with its connection string and keep credentials out of source control. The server loads environment variables with `dotenv`; start it from the `server` directory.

The client uses `http://localhost:5000/api/habits` by default. To point it elsewhere, create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api/habits
```

`VITE_API_URL` must be the full base URL for the habits API, including `/api/habits`.

## Run the application

Start the backend in one terminal:

```sh
cd server
npm run dev
```

Start the frontend in a second terminal:

```sh
cd client
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). The MongoDB server must be reachable before the backend starts.

To create a production client bundle:

```sh
cd client
npm run build
```

## Screenshots / Demo

![Habit Tracker Dashboard - Overview](./demo1.png)
![Habit Tracker Dashboard - Streaks & Progress](./demo2.png)

### MongoDB storage

![MongoDB Atlas Habit Storage](./demo3.png)
Habit records persisted in MongoDB Atlas.

## AI Development Experience

I used the **Code0 VS Code Extension** throughout this project to scaffold the Express/Mongoose backend, build the React components and CSS layout, run edge-case audits, and draft the initial documentation. I kept the workflow iterative—reviewing Code0's proposed plans before applying changes, running syntax checks (`node --check`), frontend builds/lints (`npm run build`, `npm run lint`), and testing live CRUD and persistence against MongoDB Atlas. I handled the debugging decisions myself when resolving the Atlas password URL-encoding (`%40`) and switching to the direct shard `mongodb://` URI after Node hit `querySrv ECONNREFUSED`, and I defined the custom product logic for the equal-slice daily progress donut chart and global consecutive-day fire streak counter.

### Code0 Task Record

| Activity | Task | Implementation Summary | Verification / Test Result | Status / Notes |
| --- | --- | --- | --- | --- |
| 1 | DB & Habit Model | Implemented Mongoose connection in `server/src/config/db.js` and timestamped `Habit` schema in `server/src/models/Habit.js` with `YYYY-MM-DD` validation for `completedDates`. | Both planned `node --check` commands passed. | Complete. Note: Unescaped `@` in Atlas passwords required `%40` URL-encoding; Node SRV lookups hit `querySrv ECONNREFUSED` on the host network, so the direct shard `mongodb://` URI (`tls=true&authSource=admin`) was used. |
| 2 | Streak Engine, Toggle API & Error Middleware | Implemented `server/src/utils/streak.js`, `habitController.js`, `habitRoutes.js`, `errorHandler.js` (`CastError`/`ValidationError` -> 400, missing doc -> 404), and `server.js`. Toggle validates `YYYY-MM-DD` and deduplicates `completedDates`. | All five planned `node --check` commands passed; backend started cleanly on port 5000 and connected to MongoDB Atlas. | Complete. Server test script is a placeholder; routes and streak logic were verified by inspection and live API calls. |
| 3 | Frontend API Client | Implemented `client/src/api/habits.js` with `listHabits`, `createHabit`, `updateHabit`, `toggleHabitDate`, and `deleteHabit` using `VITE_API_URL` (fallback `http://localhost:5000/api/habits`) and server-message errors on non-2xx responses. | From `client/`, `npm run build` succeeded and `npm run lint` exited with code `0`. | Complete. |
| 4 | React Habit Tracker UI & Visuals | Implemented `StatsBar.jsx`, `HabitForm.jsx`, `HabitCard.jsx`, `HabitPieChart.jsx` (50/50 grid, equal-slice daily progress in each habit's exact color), `StreakFire.jsx` (scoped Uiverse.io fire badge showing global daily streak), and `App.jsx`. | Verified UI build/lint and live CRUD, toggle, chart, and streak sync across reloads against MongoDB Atlas. | Complete. Uiverse.io MIT license attribution kept in `StreakFire` component and CSS. |
| 5 | Edge-Case Audit & README Finalization | Audited `habitController.js`, `streak.js`, and `App.jsx` for edge cases; finalized `README.md` with setup, architecture, run instructions, `demo1.png`–`demo3.png` screenshots, AI notes, and known limitations. | Checked `server/.env.example` keys (`PORT`, `MONGO_URI`), verified no `.env` or `node_modules` tracked in Git, and pushed to `main`. | Complete. |

## Known limitations

- The application has no authentication or user-specific data isolation.
- The Express server currently uses permissive CORS; restrict allowed origins before exposing it publicly.
- The server package's `npm test` command is still a placeholder. A focused Node test file covers date and input edge cases, but database and browser integration tests are not configured.
- Atlas passwords containing special characters such as `@` must be URL-encoded (e.g., `%40`) in `MONGO_URI` without angle brackets.
- On networks where Node's DNS resolver returns `querySrv ECONNREFUSED` for `mongodb+srv://`, use the direct `mongodb://` shard connection string template documented in `server/.env.example`.
