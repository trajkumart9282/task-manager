# Task Manager

A full-stack task management app with secure user authentication. Users can sign up, log in, and manage their own tasks with priorities, due dates, statuses, search, and filters.

**Live demo:** [https://task-manager-eight-pi-48.vercel.app](https://task-manager-eight-pi-48.vercel.app)

> The backend runs on Render's free tier, so the first request after a period of inactivity can take up to a minute while the server wakes up.

## Screenshots

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Search and filters
![Filters](screenshots/filters.png)

## Features

- User registration and login with JWT authentication
- Passwords hashed with bcrypt
- Create, edit, and delete tasks
- Task status (to do, in progress, done), priority (low, medium, high), and due dates
- Dashboard with live task statistics
- Search by title and filter by status and priority
- Overdue tasks highlighted automatically
- Protected API routes: each user can only access their own tasks
- Persistent login after page refresh
- Responsive design for desktop and mobile

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Deployment | Vercel (frontend), Render (backend) |

## Project Structure

```
task-manager/
├── client/                 # React frontend
│   └── src/
│       ├── api/            # Axios instance
│       ├── components/     # Reusable components
│       ├── context/        # Auth context
│       └── pages/          # Login, Register, Dashboard
└── server/                 # Express backend
    ├── config/             # Database connection
    ├── middleware/         # JWT auth middleware
    ├── models/             # User and Task models
    └── routes/             # Auth and task routes
```

## API Endpoints

| Method | Endpoint | Description | Auth required |
|---|---|---|---|
| POST | `/api/auth/register` | Create a new account | No |
| POST | `/api/auth/login` | Log in and receive a token | No |
| GET | `/api/auth/me` | Get the current user | Yes |
| GET | `/api/tasks` | List tasks (supports `status`, `priority`, `search`, `overdue` query filters) | Yes |
| POST | `/api/tasks` | Create a task | Yes |
| PUT | `/api/tasks/:id` | Update a task | Yes |
| DELETE | `/api/tasks/:id` | Delete a task | Yes |

Protected routes expect the header `Authorization: Bearer <token>`.

## Run Locally

**Prerequisites:** Node.js (LTS) and a MongoDB Atlas database (or a local MongoDB instance).

```bash
git clone https://github.com/trajkumart9282/task-manager.git
cd task-manager
```

**1. Backend**

```bash
cd server
npm install
```

Create `server/.env` from the example file and fill in your values:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

**2. Frontend** (in a second terminal)

```bash
cd client
npm install
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Environment Variables

**server/.env**

| Variable | Description |
|---|---|
| `PORT` | Port the server runs on (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `CLIENT_URL` | Deployed frontend URL (used for CORS) |

**client/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

## Deployment

- **Frontend:** deployed on Vercel with the root directory set to `client`.
- **Backend:** deployed on Render with the root directory set to `server`.
- **Database:** hosted on MongoDB Atlas.

## What I Learned

- Building a REST API with Express and MongoDB
- Implementing JWT authentication and protected routes
- Managing global auth state in React with Context
- Connecting a React frontend to a deployed backend and handling CORS
- Deploying a full-stack app across Vercel, Render, and MongoDB Atlas

## Future Improvements

- Password reset by email
- Task categories and drag-and-drop ordering
- Automated tests (Jest and Supertest)
- Dark mode

## Author

**Rajkumar T**
GitHub: [@trajkumart9282](https://github.com/trajkumart9282)