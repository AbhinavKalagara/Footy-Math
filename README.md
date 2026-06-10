# FootyMath Pro

A football player performance tracking web app powered by AI. Log your matches, training sessions, nutrition, and sleep — then get personalised insights from an AI coach built on Google Gemini.

---

## Features

- **Dashboard** — at-a-glance performance score with trend charts across all four pillars
- **Match Log** — record results, goals, assists, minutes played, and a self-rating per game
- **Training Log** — track session type, duration, intensity, and focus area
- **Nutrition Log** — daily calorie, macro (protein/carbs/fats), and water intake tracking
- **Sleep Log** — log sleep duration and quality each night
- **AI Insights** — Gemini analyses all your data and returns a structured report: strengths, improvement areas, six category-specific insights, weekly goals, and a motivational message
- **Ask the Coach** — free-text chat with the AI coach, grounded in your current performance score and position
- **Authentication** — email/password and Google sign-in via Firebase Auth; all data is per-user and synced in real time

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS v4 |
| Routing | react-router-dom |
| Charts | Recharts (Area, Bar, Pie, Line) |
| Icons | lucide-react |
| Auth & DB | Firebase Auth + Firestore |
| AI | Google Gemini (`gemini-2.5-flash-lite`) via `@google/generative-ai` |

---

## Project Structure

```
src/
├── main.jsx                  # App entry point
├── App.jsx                   # Root router — auth routes + protected AppShell
├── index.css                 # Tailwind v4 import + global styles
│
├── lib/
│   └── firebase.js           # Firebase app, Auth, Firestore, GoogleAuthProvider
│
├── context/
│   ├── AuthContext.jsx       # Firebase Auth state (login, register, Google sign-in, logout)
│   └── AppContext.jsx        # Firestore real-time listeners for all user data; CRUD helpers
│
├── components/
│   ├── ProtectedRoute.jsx    # Redirects unauthenticated users to /login
│   └── Layout/
│       ├── Sidebar.jsx       # Navigation sidebar (green-800 theme)
│       └── Header.jsx        # Top bar with page title and user info
│   └── ui/
│       └── Modal.jsx         # Reusable modal wrapper
│
├── pages/
│   ├── Login.jsx             # Email/password + Google sign-in
│   ├── Register.jsx          # New account creation
│   ├── Dashboard.jsx         # Overview: score ring, pillar breakdown, recent activity charts
│   ├── Matches.jsx           # Match log list + add-match form
│   ├── Training.jsx          # Training session log + add-session form
│   ├── Nutrition.jsx         # Daily nutrition entries + macro summary
│   ├── Sleep.jsx             # Sleep log entries + weekly average
│   ├── Insights.jsx          # AI report display + Ask the Coach chat
│   └── Profile.jsx           # Player profile editor (name, age, position, club, physicals)
│
└── utils/
    ├── scoreCalculator.js    # Performance score algorithm
    └── geminiApi.js          # Gemini API calls — generateInsights() and askCoach()
```

---

## Performance Score Algorithm

The overall score (0–100) is a weighted composite of four pillar scores, each calculated from recent data only.

```
Total = Match × 30% + Training × 25% + Nutrition × 25% + Sleep × 20%
```

| Pillar | Window | Key signals |
|---|---|---|
| **Match** | Last 5 games | Self-rating, goals, assists, result, minutes played |
| **Training** | Last 14 days | Sessions per week (vs 5-session target), average intensity |
| **Nutrition** | Last 7 days | Calorie range (2500–3800 kcal), protein (target 150 g), water (target 3 L) |
| **Sleep** | Last 7 days | Duration (optimal 7–9 hrs), self-rated quality |

Score labels: **Elite** (90+) · **Excellent** (80+) · **Good** (70+) · **Average** (55+) · **Below Average** (30+) · **Needs Work** (<30)

---

## Data Architecture

All user data lives in Firestore under a per-user path:

```
users/{uid}                    ← profile document
users/{uid}/matches/{id}       ← match entries
users/{uid}/trainings/{id}     ← training entries
users/{uid}/nutrition/{id}     ← nutrition entries
users/{uid}/sleep/{id}         ← sleep entries
```

`AppContext` opens real-time `onSnapshot` listeners for each collection when the user logs in and closes them on logout. All writes go through `addDoc`/`setDoc`/`deleteDoc` helpers exposed via context.

---

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd football-ai
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Google Gemini
VITE_GEMINI_API_KEY=
```

- **Firebase** — create a project at [console.firebase.google.com](https://console.firebase.google.com), enable Authentication (Email/Password + Google) and Firestore.
- **Gemini** — get an API key from [Google AI Studio](https://aistudio.google.com/apikey).

### 3. Run

```bash
npm run dev
```

### 4. Build

```bash
npm run build
```

---

## AI Integration

`src/utils/geminiApi.js` exposes two functions:

- **`generateInsights(data)`** — sends the player's full profile, performance score breakdown, and last N entries from each log to Gemini. Returns a structured JSON object with `overallAssessment`, `keyStrengths`, `areasForImprovement`, six category `insights`, `weeklyGoals`, and a `motivationalMessage`.

- **`askCoach(question, context)`** — sends a free-text question along with the player's position and current score. Returns a 2–4 sentence practical answer.

Both functions read `VITE_GEMINI_API_KEY` from the environment and use the `gemini-2.5-flash-lite` model.
