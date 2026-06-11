# Smart Attendance Management System

A modern, production-ready attendance management system built with React, Node.js, Express, MongoDB, and JWT authentication.

## Features

- **Role-based access control** — Admin, Teacher, and Student roles
- **Real-time check-in/check-out** — Students can mark their own attendance
- **Bulk attendance marking** — Teachers can mark entire classes at once
- **Analytics dashboard** — Weekly charts, status distribution, and monthly trends (Recharts)
- **User & class management** — Full CRUD for users and classes (Admin)
- **Responsive UI** — Professional design with Tailwind CSS
- **JWT authentication** — Secure token-based auth

## Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS  |
| Backend    | Node.js, Express.js           |
| Database   | MongoDB, Mongoose             |
| Auth       | JWT (jsonwebtoken)            |
| Charts     | Recharts                      |
| Icons      | Lucide React                  |

## Project Structure

```
smart-attendance/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth & error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # Seed script
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # Auth context
│   │   ├── pages/       # Page components
│   │   └── services/    # API client
│   └── ...
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # Edit MONGODB_URI and JWT_SECRET if needed
npm run seed           # Seed demo data
npm run dev            # Start on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
# On Windows, if install fails on esbuild postinstall:
# npm install --ignore-scripts && node node_modules/esbuild/install.js
npm run dev            # Start on http://localhost:3000
```

### Demo Accounts

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@attendance.com     | admin123    |
| Teacher | teacher@attendance.com   | teacher123  |
| Student | john@student.com         | student123  |

## API Endpoints

| Method | Endpoint                    | Description              | Access          |
|--------|-----------------------------|--------------------------|-----------------|
| POST   | /api/auth/login             | User login               | Public          |
| POST   | /api/auth/register          | User registration        | Public          |
| GET    | /api/auth/me                | Get current user         | Authenticated   |
| POST   | /api/attendance/check-in    | Check in                 | All roles       |
| POST   | /api/attendance/check-out   | Check out                | All roles       |
| GET    | /api/attendance             | List attendance records  | Authenticated   |
| POST   | /api/attendance/mark        | Mark individual          | Admin, Teacher  |
| POST   | /api/attendance/bulk-mark   | Bulk mark class          | Admin, Teacher  |
| GET    | /api/users                  | List users               | Admin, Teacher  |
| GET    | /api/classes                | List classes             | Authenticated   |
| GET    | /api/dashboard/stats        | Dashboard analytics      | Admin, Teacher  |
| GET    | /api/dashboard/student      | Student dashboard        | Student         |

## License

MIT
