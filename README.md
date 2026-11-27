# CivicLens

CivicLens is a local issue reporting and management platform that connects residents with the teams responsible for their neighborhoods. Citizens can submit reports and follow their progress. Administrators can triage reports, manage account roles, and review community analytics.

## Features

- Citizen registration and login with bcrypt password hashing and JWT authentication
- Role-protected citizen and administrator API routes
- Reports with title, description, category, location, and optional image attachment
- Report categories: Garbage, Road Damage, Water Leakage, Electricity, Streetlight, and Other
- Citizen report history and status tracking
- Admin report inbox, search, status updates, and report deletion
- Admin user directory and citizen/admin role management
- Dashboard statistics, category breakdowns, and resolution summary
- Responsive landing page and dashboard navigation
- Express validation and error handling, Helmet security headers, and authentication rate limiting

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express 4, REST API, MVC-style controllers and routes |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, role authorization middleware |
| Uploads | Multer, local image storage (5 MB maximum) |
| Version control | Git |

## Architecture

The Vite React application serves the public landing page and authenticated dashboards. Its shared API client sends JSON or multipart requests to the Express API and attaches the saved bearer token to protected calls. The API validates requests, applies authentication and role middleware, and uses Mongoose models to read and write MongoDB records. Uploaded images are served from the backend's configured upload directory.

The backend follows an MVC-style layout: routes map REST paths to controllers, controllers implement request handling, models define MongoDB schemas, and middleware handles authentication, uploads, and errors. Public registration always creates a citizen account. Use the admin bootstrap script or an existing administrator to grant admin access.

## Project structure

```text
.
├── .env.example                 # Sanitized backend environment template
├── .gitignore
├── package.json                 # Root development, test, and build scripts
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   ├── src/
│   │   ├── App.jsx               # Landing page and role-aware dashboard views
│   │   ├── api.js                # REST client and token handling
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   └── components/           # Brand, authentication, report form, status UI
│   └── test/                     # Frontend workflow and category checks
└── backend/
    ├── .env.example              # Backend environment template
    ├── package.json
    ├── scripts/createAdmin.js    # Admin account bootstrap
    ├── src/
    │   ├── app.js                # Express app, middleware, and health route
    │   ├── server.js             # API listener and MongoDB connection
    │   ├── config/db.js
    │   ├── controllers/          # Authentication and complaint handlers
    │   ├── middleware/           # JWT, roles, uploads, and errors
    │   ├── models/               # User and complaint schemas
    │   └── routes/               # Authentication and complaint REST routes
    └── test/                     # Backend model and schema checks
```

## Requirements

- Node.js 20 or newer
- npm
- A local MongoDB server or a MongoDB Atlas cluster

## Local installation

1. Install dependencies from the project root:

   ```sh
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

2. Create the backend environment file:

   **PowerShell**

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

   **macOS/Linux**

   ```sh
   cp backend/.env.example backend/.env
   ```

3. Edit `backend/.env`. Set `MONGODB_URI` to your local database or Atlas URI. Replace the `JWT_SECRET` example with a random value of at least 32 characters. To generate one locally with Node.js:

   ```sh
   node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

   The command prints the secret in your terminal; paste it only into your local `backend/.env`. Never commit that file. `CLIENT_URL` should match the frontend origin.

4. Start both development servers from the project root:

   ```sh
   npm run dev
   ```

   The frontend is served at `http://localhost:5173`. The backend API is at `http://localhost:5000`, with health check at `http://localhost:5000/api/health`.

The API health route returns HTTP 200 while the service is running. Its JSON status is `ok` when MongoDB is connected and `degraded` when it is not. Data endpoints return HTTP 503 until the database connection is available.

### Deploying the API on Render

For a Render Web Service using the repository root as its root directory, use `npm install --prefix backend` as the build command and `npm start` as the start command. The root start script delegates to `backend/src/server.js`; that server listens on Render's `PORT`. Configure `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` in Render's environment settings. Set the health check path to `/api/health`. The `/` route also returns the service and MongoDB state.

To override the frontend API base URL, create `frontend/.env` and set `VITE_API_URL`, such as `VITE_API_URL=http://localhost:5000/api`. The default is `http://localhost:5000/api`.

## Environment variables

| Variable | File | Purpose | Local default |
|---|---|---|---|
| `PORT` | `backend/.env` | Express port | `5000` |
| `MONGODB_URI` | `backend/.env` | MongoDB connection string | `mongodb://127.0.0.1:27017/civiclens` |
| `JWT_SECRET` | `backend/.env` | Secret used to sign and verify JWTs | Replace the template placeholder with a random secret |
| `JWT_EXPIRES_IN` | `backend/.env` | JWT lifetime | `7d` |
| `CLIENT_URL` | `backend/.env` | Allowed frontend CORS origin | `http://localhost:5173` |
| `UPLOAD_DIR` | `backend/.env` | Directory for uploaded report images | `uploads` (relative to the backend working directory) |
| `VITE_API_URL` | Optional `frontend/.env` | Frontend API base URL | `http://localhost:5000/api` |

Both `.env.example` files contain placeholders or local defaults only. Local `.env` files are excluded by `.gitignore`.

## MongoDB Atlas setup

1. Create a MongoDB Atlas project and cluster.
2. Under **Database Access**, create a database user. This is separate from your Atlas website login. Grant the user read/write access to the `civiclens` database.
3. Under **Network Access**, allow the public IP address of the machine running CivicLens. Avoid opening access to all IP addresses for routine development.
4. Select **Connect → Drivers → Node.js** and copy the connection string provided by Atlas.
5. Put the URI in `backend/.env` as `MONGODB_URI`, using `civiclens` as the database name. URL-encode reserved characters in the database user's password. Do not commit or share the resulting URI.
6. Restart the backend and check `http://localhost:5000/api/health`. A connected database is reported as `"mongodb":"connected"`.

## Administrator setup

After configuring `backend/.env` and connecting MongoDB, create a local admin account with:

```sh
npm run admin --prefix backend -- "CivicLens Admin" admin@example.com "YOUR_UNIQUE_STRONG_PASSWORD"
```

Replace the example email and password with values you choose locally. This script creates the admin account or promotes an existing account with the same email. The password is hashed before storage. Do not use the example values as real credentials.

## API overview

API routes are rooted at `/api`; the unprefixed `GET /` endpoint also returns the service health payload. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | API and MongoDB connection status |
| `POST` | `/auth/register` | Public | Register a citizen |
| `POST` | `/auth/login` | Public | Authenticate and return a JWT |
| `GET` | `/auth/me` | Signed in | Return the current account |
| `GET` | `/complaints` | Signed in | Citizens get their own reports; admins get all reports. Supports `status`, `category`, `search`, `page`, and `limit` query parameters. |
| `POST` | `/complaints` | Signed in | Create a report; accepts JSON or multipart form data with optional `image` |
| `GET` | `/complaints/stats` | Admin | Community totals and category/status statistics |
| `GET` | `/complaints/users` | Admin | List registered users |
| `PATCH` | `/complaints/users/:id/role` | Admin | Set a user's role to `citizen` or `admin` |
| `PATCH` | `/complaints/:id/status` | Admin | Update report status and append status history |
| `DELETE` | `/complaints/:id` | Admin | Delete a report and its uploaded image |

Report statuses are `Submitted`, `In Review`, `In Progress`, `Resolved`, and `Rejected`.

## Scripts

| Location | Command | Purpose |
|---|---|---|
| Root | `npm run dev` | Run frontend and backend development servers together |
| Root | `npm start` | Start the backend using Render's `PORT` |
| Root | `npm test` | Run backend and frontend test suites |
| Root | `npm run build` | Build the frontend production bundle |
| Backend | `npm run dev --prefix backend` | Run the API with nodemon |
| Backend | `npm start --prefix backend` | Run the API without nodemon |
| Backend | `npm test --prefix backend` | Run backend tests with Node's test runner |
| Backend | `npm run admin --prefix backend -- ...` | Create or promote an admin account |
| Frontend | `npm run build --prefix frontend` | Build the Vite frontend |
| Frontend | `npm test --prefix frontend` | Run frontend checks |

## Testing

Run the existing test suites from the project root:

```sh
npm test
```

Run the backend suite alone with `npm test --prefix backend`. Tests cover backend model/schema rules and frontend status/category coverage. For live API workflows, configure a development database and use test-only accounts and reports; do not run test data against a production database.

Build the frontend with:

```sh
npm run build
```

## GitHub submission checklist

- Keep `backend/.env` and any other real environment files local; `.gitignore` excludes them.
- Review `git status` and inspect files before staging.
- Commit only the sanitized `.env.example` templates, source, lockfiles, README, and other intended project files.
- This repository has not been committed or pushed by this setup guide.
