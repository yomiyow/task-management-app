# Task Manager App

A full-stack task management application with create, read, update, delete, search, and status-filtering functionality.

## Screenshots

### Task List
![Task list view](./docs/all-task.png)

### Adding a Task
![Add task modal](./docs/add-task.png)

### Editing Tasks
![Edit task modal](./docs/edit-task.png)

### Filtering Tasks (Completed)
![Status filters](./docs/filtered-completed.png)

### Filtering Tasks (Incomplete)
![Status filters](./docs/filtered-incomplete.png)

## Features

- Create, edit, and delete tasks
- Mark tasks as complete/incomplete
- Search tasks by title
- Filter tasks by status (All / Completed / Incomplete)

## Tech Stack

**Frontend**
- React + TypeScript
- Vite
- Tailwind CSS + DaisyUI

**Backend**
- Node.js + Express + TypeScript
- PostgreSQL (via `pg-promise`)

## Project Structure

```
task-management-app/
├── backend/          # Express API server
├── frontend/         # React client
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [Docker](https://www.docker.com/) (for running PostgreSQL)
- npm (comes with Node.js)

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/yomiyow/task-management-app.git
cd task-management-app
```

### 2. Start the database

From the project root:

```bash
docker compose up -d
```

This spins up a PostgreSQL container on `localhost:5432` with the credentials defined in `docker-compose.yml`.

### 3. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` with the following (see `.env.example` for reference):

```env
DB_USER=myuser
DB_PASSWORD=mypassword
DB_PORT=5432
DB_NAME=mydatabase
```

### 4. Create the database table

With the Postgres container running (Step 2), create the `tasks` table using the SQL script provided in `backend/src/db/queries.sql`.

open `backend/src/db/queries.sql` in your preferred database client (TablePlus, DBeaver, pgAdmin, the PostgreSQL extension in VS Code, etc.), connect to the `mydatabase` database, and run the `CREATE TABLE` statement manually.

### 5. Start the backend server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

### 6. Set up the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173` (default Vite dev server port).

## Database Schema

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

See `backend/src/db/queries.sql` for the full script.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks (supports `?search=` and `?status=` query params) |
| POST | `/api/tasks` | Create a new task |
| PATCH | `/api/tasks/:id` | Update a task's title/description |
| PATCH | `/api/tasks/:id/toggle` | Toggle a task's completion status |
| DELETE | `/api/tasks/:id` | Delete a task |

Make sure the Docker Postgres container (`docker compose up -d`) is running before starting the backend.

## Stopping the Database

```bash
docker compose down
```