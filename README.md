# NutriGuard

A calorie & fat tracking web app with smart reminders, a BMI/health dashboard,
and a freemium business model — built as a MERN-stack mini-project.

## Stack

- **Frontend:** React 18 (Vite), React Router, Recharts, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt
- **No external API keys required** — a curated food database is seeded locally
  instead of calling USDA FoodData Central, so the app runs fully offline/locally.

## What's implemented

- Email/password auth (JWT)
- Onboarding flow that calculates BMR (Mifflin-St Jeor), TDEE, and daily
  calorie/fat goals from age, gender, height, weight, activity level and goal
- Meal logging by category (breakfast/lunch/dinner/snack) with a searchable
  food database + custom food creation
- Dashboard: today's calorie/fat progress ("plate" gauges), BMI gauge with
  health zones, estimated body fat %, and a 7-day trend chart
- Daily streak tracking (consecutive days within goal range)
- Client-side reminder toasts (water / movement breaks) based on saved intervals
- A demo "Pro" toggle representing the premium tier (no real payment gateway
  wired in — see "What's intentionally left out" below)

## What's intentionally left out (and why)

This was scoped as a mini-project demo, not a production SaaS:

- **No real payment gateway.** The Pro toggle flips `isPremium` directly via
  an API call. For production, swap this for Razorpay/Stripe checkout + webhook.
- **No AI meal recommendations.** The original concept proposed AI-generated
  diet plans (e.g. via Gemini or the Anthropic API). Wiring this in is
  straightforward — add a route that calls an LLM with the user's profile/goals
  and recent logs — but was left out to keep the scope demoable in one sitting.
- **No live USDA FoodData Central integration.** The local seed list keeps the
  app self-contained; swapping in the real API just means replacing the
  `/api/foods/search` handler with a fetch to USDA's endpoint (requires a free
  API key from https://fdc.nal.usda.gov/api-guide).
- **Body fat % is an estimate** (Deurenberg formula from BMI/age/gender), not a
  clinical measurement — labelled as such in the API response and UI.

## Project structure

```
nutriguard/
├── backend/
│   ├── config/db.js          MongoDB connection
│   ├── models/                User, FoodItem, MealLog schemas
│   ├── middleware/auth.js     JWT verification
│   ├── utils/calculations.js  BMR/TDEE/BMI/body-fat formulas
│   ├── routes/                auth, users, foods, meals, dashboard
│   ├── seed/seedFoods.js      Seeds ~25 common foods (Indian + global)
│   └── server.js
└── frontend/
    └── src/
        ├── api/client.js      Axios instance with JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/        PlateGauge, BMIGauge, WeeklyChart, ReminderToast, Navbar
        └── pages/              Login, Register, Onboarding, Dashboard, LogMeal, History
```

## Setup

### Prerequisites

- Node.js 18+
- A MongoDB instance — either local (`mongod`) or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI to your local/Atlas connection string,
# and set JWT_SECRET to any long random string
npm run seed     # one-time: populates the food database
npm run dev      # starts the API on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev      # starts the app on http://localhost:5173
```

The Vite dev server proxies `/api/*` requests to `http://localhost:5000`
(see `vite.config.js`), so just open http://localhost:5173 once both servers
are running.

### 3. First use

1. Register an account
2. Complete onboarding (age, gender, height, weight, activity, goal) — this
   calculates your daily targets
3. Log a few meals from the seeded food list, or add a custom food
4. View your dashboard for progress, BMI, and the weekly trend

## Design notes

The UI uses a "pantry at night" palette (deep ink-green base, gold + persimmon
accents) with Fraunces for display type and a monospace face for all numeric
data (calories, grams) — a nod to nutrition-label typography. The dashboard's
signature visual is a "plate" gauge: today's intake fills a circular plate
outline rather than a generic progress ring, to keep the food metaphor literal.

## Suggested talking points for a viva/demo

- Why Mifflin-St Jeor over Harris-Benedict (more accurate for modern populations)
- Trade-off of storing `calories`/`fatGrams` as a snapshot on each `MealLog`
  rather than always recomputing from the live `FoodItem` (preserves history
  if a food's nutrition data is edited later)
- How the streak logic tolerates a ±10%/-30% band around the goal rather than
  requiring an exact hit, to avoid punishing normal day-to-day variation
- Where you'd add AI meal recommendations (a new route + LLM call using the
  user's profile and recent log history as context) for the Pro tier
