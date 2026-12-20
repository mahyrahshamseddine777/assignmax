# AssignMax (Milestone 3)

CSC3050 Web Programming — Mahyrah Shamseddine and Derrich Tawiah

AssignMax is a website that helps students keep track of their assignments and deadlines. We inherited the original Assignment Tracker from Ryan Sobocienski and Danielle Forth and expanded it by adding a SQLite database, user accounts, authentication, folders and an updated dashboard.

## Features

- User registration, login and sign out
- Create, view, edit and delete assignments
- Assignment titles, descriptions, courses, due dates, statuses and visibility settings
- Create folders and organize assignments into folders
- Light/dark theme preference
- Upcoming Due Dates: incomplete assignments due today through seven days from today, sorted by date (included after the upcoming-dates changes are merged)
- SQLite storage for accounts, assignments and folders

## Technologies Used

- React, Vite, React Router, HTML, CSS and JavaScript
- Node.js and Express
- SQLite, Prisma 7 and the better-sqlite3 adapter
- bcryptjs, JSON Web Tokens (JWT) and HTTP-only cookies
- Git, GitHub and Vitest

## Installation and Setup

You will need Git, Node.js 24 LTS (the development environment used Node 24), and npm. Open two terminals after cloning the repository.

```bash
git clone https://github.com/dtaw-2/assignmax.git
cd assignmax/server
npm ci
```

Create a local `server/.env` if one does not exist. Do not overwrite a working `.env` or commit it to GitHub. Example settings for a fresh installation:

```dotenv
DATABASE_URL=file:./dev.db
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Generate a unique secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and replace the placeholder. Keep the generated value private.

Build the Prisma client and apply the migrations:

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npx prisma migrate status --config prisma7.config.ts
node --import tsx index.js
```

The backend runs at http://localhost:3001 by default. We use `node --import tsx index.js` because the generated Prisma client contains TypeScript files. If the start script has been updated to use tsx, `npm start` works as well.

**Database path note:** The current Prisma CLI config uses a local database URL, while the runtime adapter uses `DATABASE_URL`. Make sure both point to the same SQLite file before applying migrations. If the application reports a missing column even when migration status says it is up to date, inspect the actual runtime database path and schema. Back up the database before repairing it; do not reset it just to fix a missing column. For deployment, configure both to use the same absolute database URL.

In the second terminal, from the repository root:

```bash
cd client
npm ci
npm run dev
```

Open http://localhost:5173 (or the URL displayed by Vite). Register with a unique username and email and a password of at least eight characters. The Vite development proxy forwards `/api` requests to Express on port 3001.

## Database Structure

| Table | Purpose |
| --- | --- |
| users | Account information, hashed passwords and theme preferences |
| assignments | Assignment information, deadline, status, visibility and owner |
| folders | Folder information and owner |
| folder_items | Connects assignments to folders |

Each table has an ID as its primary key. The `user_id`, `folder_id` and `assignment_id` foreign keys connect related records. Usernames and emails are unique. A folder can contain multiple assignments, and the unique `assignment_id` in `folder_items` limits an assignment to one folder at a time.

## Database Rationale

The main reason we decided to use a database was because the original project stored assignments in an array. Every time the server restarted the information was lost, which wouldnt be useful for a student who needs to keep track of assignments throughout an entire semester. We chose SQLite because it allows the information to be stored in a local file and we dont have to set up a separate database server. We also chose Prisma 7 because it is similar to what we used in Module 4 and helps us work with the database and manage changes to the schema.

The users table is important because assignments and folders need to be associated with the user who created them. A user can have multiple assignments and folders but each assignment has one owner. The folder_items table allows multiple assignments to belong to a folder without having to repeat the folder information for every assignment. The unique constraint on assignment_id means that an assignment can only be in one folder at a time.

One trade-off with SQLite is that it is easier to install and maintain for a smaller project like ours, but it may not be the best option if we were to have a large number of students writing to the database at the same time. We would also need to make changes to our folder relationship if we wanted an assignment to belong to multiple folders in the future. For the current size and purpose of AssignMax, we felt SQLite was an appropriate choice.

## API Routes

The updated frontend uses these routes (all paths begin with `/api`).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/register | Register an account |
| POST | /api/login | Log in |
| POST | /api/logout | Clear the login cookie |
| GET | /api/getUserInfo | Retrieve signed-in user information |
| PATCH | /api/updateTheme | Update theme preference |
| POST | /api/addAssignment | Create an assignment |
| GET | /api/getAssignmentList | List assignments |
| GET | /api/getAssignment/:id | View an assignment |
| PATCH | /api/updateAssignment/:id | Edit an assignment |
| DELETE | /api/deleteAssignment/:id | Delete an assignment |
| POST | /api/addFolder | Create a folder |
| GET | /api/getFolderList | List folders |
| GET | /api/getFolder/:id | View a folder |
| PATCH | /api/updateFolder/:id | Edit a folder |
| DELETE | /api/deleteFolder/:id | Delete a folder |
| POST | /api/addFolderItems | Associate an assignment with a folder |
| GET | /api/getFolderItems | Retrieve folder contents |
| GET | /api/getAssignmentFolder | Retrieve an assignment's folder association |

## Security and Authentication

The application hashes passwords using bcrypt instead of storing them as plain text. JWTs are signed using a private secret loaded from the environment, with a default expiration of seven days. The current frontend uses an HttpOnly cookie to carry the token. Signing out clears the cookie. The schema also uses primary keys, foreign keys, unique constraints and defaults to maintain the integrity of the information.

Our earlier integration branch implemented parameterized SQL through `rows()` and `run()` and verified authentication and ownership checks. The redesigned controllers use Prisma model operations. Before making the current version publicly available, we need to verify that password comparison is awaited, every private endpoint requires authentication, and reads and writes use the authenticated user's ID rather than trusting IDs provided by the browser. The current public main branch still needs these security checks corrected and retested. JWT secrets and password hashes must never be returned to the browser or committed to GitHub.

## Database Reset

The repository includes a reset script for local development. Only use it if you intend to erase the local database, have backed up any important information, and have confirmed the CLI and runtime database paths match.

```bash
npm run db:reset -- --confirm
```

This is not needed for normal startup or deployment.

## Testing

On November 29, 2026, the SQL/JWT integration branch (commit `96e5016`) passed an integration test covering registration, login, assignment CRUD, input validation, missing and invalid tokens (401), cross-user access (403), deletion (204), missing records (404), and persistence after a real server restart.

Those tests were run against the earlier API, not the redesigned frontend. The original `npm test` suite needs to be adapted to the current cookie-based routes and a correctly isolated test database before it can establish that the newest version passes. Do not run it against your development or hosted database until that isolation is confirmed.

For the final dashboard, manually test registration, login, logout, creating and editing assignments, confirming/canceling deletion, folders, and upcoming dates. For upcoming dates, check today, tomorrow, a date more than seven days away, and a completed assignment. Verify the order and that clicking a deadline opens the corresponding assignment. These checks are a test plan, not a claim that all tests have already passed on main.

## Team Contributions

- Derrich Tawiah: database design, application rebranding and redesigned frontend, authentication interface, and folder-related features.
- Mahyrah Shamseddine: SQL persistence integration, CRUD and ownership checks, integration testing, database troubleshooting, upcoming due dates and README documentation.

## Hosting

The application currently runs locally. We plan to deploy the built React client and Express server together over HTTPS so cookie authentication and `/api` requests use the same origin. A host must provide persistent storage for the SQLite database; temporary filesystems can lose data during restarts. We will add the live URL here after the security checks, deployment and persistence tests are complete.

Repository: https://github.com/dtaw-2/assignmax
