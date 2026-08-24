# Habit Tracker with Streaks

A full-stack Habit Tracker application that allows users to create habits, check in daily, backfill missed dates, and track current and longest streaks based on their local timezone.

## Features

- User registration and login
- JWT-based authentication
- IANA timezone selection during registration
- Create habits
- Update habits
- Delete habits
- Daily habit check-ins
- Backfill missed dates
- Prevent future-date check-ins
- Prevent duplicate check-ins for the same local day
- Prevent check-ins before a habit was created
- Current streak calculation
- Longest streak calculation
- Habit history
- Timezone-aware local-day handling
- Input validation
- Meaningful API error responses
- User-specific habit and check-in data

## Tech Stack

### Frontend

- React.js
- Vite
- React Router
- Axios
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

## Project Structure

```text
Habit-Tracker-Assignment/
│
├── backend/
│   ├── controllers/
│   │   ├── Authcontroller.js
│   │   ├── Habitcontroller.js
│   │   └── Checkincontroller.js
│   │
│   ├── middleware/
│   │   └── Authmiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Habit.js
│   │   └── Checkin.js
│   │
│   ├── routes/
│   │   ├── Authroutes.js
│   │   ├── Habitroutes.js
│   │   └── Checkinroutes.js
│   │
│   ├── utils/
│   │   ├── localday.js
│   │   └── streaks.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
Prerequisites

Make sure the following are installed:

Node.js
npm
MongoDB
Installation
1. Clone the repository
git clone https://github.com/VitheshThiraviyam/Habit-Tracker-Assignment.git

Move into the project:

cd Habit-Tracker-Assignment
Backend Setup

Navigate to the backend:

cd backend

Install dependencies:

npm install

Create a .env file inside the backend folder:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000

Start the backend:

npm start

The backend will run on:

http://localhost:5000
Frontend Setup

Open another terminal.

Navigate to the frontend:

cd frontend

Install dependencies:

npm install

Create a .env file inside the frontend folder:

VITE_API_URL=http://localhost:5000/api

Start the frontend:

npm run dev

The frontend will normally run on:

http://localhost:5173
Environment Variables

The actual .env files contain secrets and should not be committed to GitHub.

Backend .env
MONGO_URI=
JWT_SECRET=
PORT=5000
Frontend .env
VITE_API_URL=

Example files can be provided as:

backend/.env.example
frontend/.env.example
Authentication

The application uses JWT-based authentication.

During registration, the user provides:

Email
Password
IANA timezone

Example:

Email: user@example.com
Password: password123
Timezone: Asia/Kolkata

The password is hashed using bcryptjs before it is stored in MongoDB.

After successful login, the backend generates a JWT containing the user's ID.

Protected API routes require the JWT token.

Timezone and Local-Day Logic

Timezone handling is one of the most important parts of this application.

Each user has an IANA timezone stored in the database.

Examples:

Asia/Kolkata
America/New_York
Europe/London

The application does not rely on the browser or laptop timezone to determine the user's current day.

Instead, the backend uses the timezone stored for the authenticated user.

The local-day logic is isolated in:

backend/utils/localday.js

The backend converts the current time into the user's local calendar date in:

YYYY-MM-DD

format.

For example, the same moment in time can represent different calendar dates in different timezones.

Therefore, the application treats the user's local calendar day as the source of truth for check-ins and streak calculations.

Check-in Design

Each check-in stores:

habitId
userId
checkedAt
localDate

Example:

{
  "habitId": "...",
  "userId": "...",
  "checkedAt": "2026-08-24T10:30:00.000Z",
  "localDate": "2026-08-24"
}

checkedAt represents the actual timestamp.

localDate represents the user's local calendar date.

This allows the application to calculate streaks based on calendar days rather than elapsed hours.

Duplicate Check-in Protection

The CheckIn model uses a unique compound index:

checkInSchema.index(
  { habitId: 1, localDate: 1 },
  { unique: true }
);

This ensures that a habit cannot have multiple check-ins for the same local day.

The backend also checks for an existing check-in before creating a new one.

If a duplicate is detected, the API returns:

409 Conflict

Example response:

{
  "message": "Already checked in for this day"
}
Backfilling Missed Dates

Users can check in for previous dates.

For example, if today is:

2026-08-24

the user can check in for:

2026-08-23
2026-08-22
2026-08-21

This allows users to backfill missed dates.

However, users cannot check in for:

A future date
A date before the habit was created
Validation

The backend validates all important inputs.

Required fields

Registration requires:

Email
Password
Timezone

Habit creation requires:

Habit name
Future dates

Users cannot check in for a future local date.

Example:

{
  "message": "Cannot check in for a future date"
}
Duplicate dates

A habit can only have one check-in for a particular local date.

Habit creation date

Users cannot create a check-in for a date before the habit was created.

Date format

Check-in dates must use:

YYYY-MM-DD
Streak Calculation

Streak calculation is handled on the backend.

The logic is isolated in:

backend/utils/streaks.js

The algorithm:

Removes duplicate dates.
Sorts the dates.
Finds consecutive calendar days.
Calculates the longest consecutive sequence.
Calculates the current streak based on today or yesterday.

The calculation uses local calendar dates rather than elapsed hours.

For example:

August 20
August 21
August 22
August 23

produces:

Current Streak: 4
Longest Streak: 4

If the user has no check-in today but checked in yesterday, the current streak can still continue.

If there is a gap in the sequence, the current streak is broken.

API Endpoints
Authentication
Register
POST /api/auth/register

Creates a new user.

Example request:

{
  "email": "user@example.com",
  "password": "password123",
  "timezone": "Asia/Kolkata"
}
Login
POST /api/auth/login

Authenticates the user and returns a JWT token.

Profile
GET /api/auth/profile

Returns authenticated user information.

Authentication required.

Today
GET /api/auth/today

Returns today's local date based on the authenticated user's timezone.

Example:

{
  "today": "2026-08-24"
}

Authentication required.

Habit Endpoints
Create Habit
POST /api/habits

Creates a new habit.

Get Habits
GET /api/habits

Returns all habits belonging to the authenticated user.

The response includes:

Habit information
Current streak
Longest streak
Whether the habit was completed today
Get Habit
GET /api/habits/:id

Returns a specific habit.

Get Habit Details
GET /api/habits/:id/details

Returns:

Habit information
Current streak
Longest streak
Check-in history
Today's completion status
Update Habit
PUT /api/habits/:id

Updates the habit name or description.

Delete Habit
DELETE /api/habits/:id

Deletes the habit and its associated check-ins.

Check-in Endpoints
Create Check-in
POST /api/habits/:habitId/checkins

Creates a check-in for a specific habit.

Example request:

{
  "date": "2026-08-24"
}
Get Check-ins
GET /api/habits/:habitId/checkins

Returns the check-in history for a habit.

HTTP Status Codes

The application uses meaningful HTTP status codes.

200 OK
201 Created
400 Bad Request
401 Unauthorized
404 Not Found
409 Conflict
500 Internal Server Error

Examples:

400 → Invalid input or future date
401 → Authentication required
404 → Resource not found
409 → Duplicate check-in
500 → Server error
Security

The application includes several security measures:

Passwords are hashed using bcrypt.
Passwords are never stored as plain text.
JWT is used for authentication.
Protected routes require authentication.
Users can only access their own habits.
Users can only access their own check-ins.
MongoDB unique constraints prevent duplicate check-ins.
Secrets are stored in environment variables.
.env files are excluded from Git.
Important Design Decisions
1. Server-side timezone handling

The backend determines the user's local day using the IANA timezone stored in the user's account.

This prevents the frontend or browser timezone from becoming the source of truth.

2. Store localDate separately

Each check-in stores both:

checkedAt
localDate

checkedAt stores the actual timestamp.

localDate stores the user's local calendar day.

This makes streak calculations predictable and timezone-aware.

3. Server-side streak calculation

The backend calculates current and longest streaks.

The frontend only displays the calculated results.

This prevents the client from manipulating streak values.

4. Database-level duplicate protection

The unique compound index:

{
  habitId: 1,
  localDate: 1
}

prevents duplicate check-ins even if multiple requests are made at approximately the same time.

5. User data isolation

Every habit and check-in is associated with a userId.

API queries verify that the requested resource belongs to the authenticated user.

Edge Cases Handled

The application handles the following cases:

Duplicate registration
Invalid login credentials
Missing registration fields
Missing habit name
Invalid check-in date format
Future check-in dates
Check-in before habit creation
Duplicate check-ins
Non-existent habits
Non-existent users
Unauthorized API requests
Broken or expired authentication tokens
Empty habit lists
Streaks with gaps
Check-in on today
Check-in on yesterday
Backfilled check-ins
Git Workflow

The project uses a feature branch workflow.

Main branch:

main

Assignment development branch:

feat/habit-tracker

The assignment changes are submitted through a Pull Request:

feat/habit-tracker → main
Running the Project

Start the backend:

cd backend
npm install
npm start

Start the frontend in another terminal:

cd frontend
npm install
npm run dev

Then open:

http://localhost:5173
Future Improvements

Possible future improvements include:

Automated unit and integration tests
API rate limiting
Refresh tokens
More detailed analytics
Pagination for large check-in histories
Production deployment
Improved UI animations
More comprehensive error logging

These improvements were intentionally kept outside the core assignment scope to focus on the required functionality.

Author

Vithesh Thiraviyam

Built as a take-home assignment for a Product Engineering Intern — Full Stack position.