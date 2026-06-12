# Smart Attendance Management System

A full-stack attendance management application built with React, Node.js, Express, MongoDB, and JWT authentication.

## Features

- **JWT Authentication** — Secure login/register with role-based access (admin, teacher)
- **Student Management** — CRUD operations with search and class filtering
- **Class Management** — Organize students by class, section, and subject
- **Attendance Marking** — Mark present/absent/late with bulk actions
- **Dashboard Analytics** — Real-time stats with Recharts (trend, pie, bar charts)
- **Reports** — Filterable attendance reports with CSV export
- **Responsive UI** — Modern design with Tailwind CSS, works on all devices

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS      |
| Charts     | Recharts                          |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB (Mongoose)                |
| Auth       | JWT + bcrypt                      |

## Project Structure

```
smart-attendance/
├── backend/
│   └── src/
│       ├── config/        # Database connection
│       ├── controllers/   # Route handlers
│       ├── middleware/    # Auth & error handling
│       ├── models/        # Mongoose schemas
│       ├── routes/        # API routes
│       └── utils/         # Helpers
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── charts/    # Recharts components
│       │   ├── layout/    # Sidebar, Header, Layout
│       │   └── ui/        # Reusable UI components
│       ├── context/       # Auth context
│       ├── pages/         # Route pages
│       └── services/      # API client
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # Edit with your MongoDB URI and JWT secret
npm run seed           # Seed demo data
npm run dev            # Start on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev            # Start on http://localhost:5173
```

### Demo Credentials

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@attendance.com     | admin123    |
| Teacher | teacher@attendance.com   | teacher123  |

## API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | `/api/auth/register`            | Register user            |
| POST   | `/api/auth/login`               | Login                    |
| GET    | `/api/auth/me`                  | Get current user         |
| GET    | `/api/students`                 | List students            |
| POST   | `/api/students`                 | Create student           |
| GET    | `/api/classes`                  | List classes             |
| POST   | `/api/classes`                  | Create class             |
| GET    | `/api/attendance/class/:id`     | Get class attendance     |
| POST   | `/api/attendance/mark`          | Mark attendance          |
| GET    | `/api/attendance/report`        | Attendance report        |
| GET    | `/api/dashboard/stats`          | Dashboard statistics     |

## License

MIT
