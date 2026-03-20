# Employee Management System - Frontend

A modern React frontend for the Employee Management System API.

## Features

- Modern, responsive UI design
- JWT authentication with token refresh
- Dashboard with statistics (Admin)
- Employee CRUD operations
- Search and filtering
- Pagination
- Profile management
- Password change functionality
- Role-based access control

## Tech Stack

- **Framework**: React 18
- **Routing**: React Router DOM 6
- **HTTP Client**: Axios
- **Styling**: Custom CSS (no frameworks required)
- **Icons**: Font Awesome
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 16+ installed
- Backend server running on `http://localhost:8000`

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will start at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Layout.jsx       # Main layout with sidebar
│   │   ├── EmployeeModal.jsx # Add/Edit employee modal
│   │   └── Toast.jsx        # Toast notifications
│   ├── context/
│   │   └── AuthContext.jsx  # Authentication state management
│   ├── pages/
│   │   ├── Login.jsx        # Login page
│   │   ├── Register.jsx     # Registration page
│   │   ├── Dashboard.jsx    # Dashboard with stats
│   │   ├── Employees.jsx    # Employee list with CRUD
│   │   └── Profile.jsx      # User profile page
│   ├── services/
│   │   └── api.js          # API service with interceptors
│   ├── styles/
│   │   └── index.css       # Global styles
│   ├── App.jsx             # Main app with routing
│   └── main.jsx            # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## User Roles

### Admin
- View all employees
- Add new employees
- Edit employee information
- Delete employees
- View dashboard statistics
- Update employee roles

### Employee
- View own profile
- Edit personal information (name, phone)
- Change password

## Pages

### Login (`/login`)
- Email and password authentication
- Error handling for invalid credentials

### Register (`/register`)
- User registration with role selection
- Password validation
- Success/error feedback

### Dashboard (`/dashboard`)
- Welcome message with user's name
- Employee statistics (Admin only)
- Recent employees table (Admin only)
- Department distribution chart (Admin only)

### Employees (`/employees`)
- Search by name or email
- Filter by department and role (Admin)
- Pagination
- Add/Edit/Delete actions (Admin)
- View employee details

### Profile (`/profile`)
- View personal information
- Edit name
- Change password
- Account information

## API Integration

The frontend connects to the Django REST API at `http://localhost:8000/api/`.

API endpoints:
- `POST /api/users/register/` - Register user
- `POST /api/users/login/` - Login
- `POST /api/users/logout/` - Logout
- `GET /api/users/profile/` - Get profile
- `PATCH /api/users/profile/` - Update profile
- `POST /api/users/change-password/` - Change password
- `GET /api/employees/` - List employees
- `POST /api/employees/` - Create employee
- `GET /api/employees/{id}/` - Get employee
- `PATCH /api/employees/{id}/` - Update employee
- `DELETE /api/employees/{id}/` - Delete employee
- `GET /api/employees/stats/` - Get statistics

## Authentication Flow

1. User logs in with email/password
2. Server returns access and refresh tokens
3. Access token is stored in localStorage
4. Axios interceptor adds token to all requests
5. If token expires, interceptor automatically refreshes
6. On logout, tokens are cleared and blacklisted
