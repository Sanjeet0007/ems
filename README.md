# HR Management System (HRMS)

A complete HR Management System built with Django, Django REST Framework, React, and MySQL.

## Features

### Authentication & Roles
- JWT-based Authentication (Access + Refresh tokens)
- Three roles: **Admin**, **HR**, **Employee**
- Role-based access control

### Employee Management
- CRUD operations for employees
- Search and filtering
- Admin/HR can manage all employees

### Attendance System
- Daily check-in/check-out
- Check-in: 5:00 AM - 12:00 PM
- Check-out: After 6:00 PM
- Automatic status marking:
  - **Present**: Check-in before 9:15 AM
  - **Late**: Check-in after 9:15 AM
  - **Absent**: No check-in recorded
- Working hours calculation
- Attendance history
- Management dashboard with attendance rates

### Leave Management
- Multiple leave types: Sick, Casual, Earned, Maternity, Paternity, Unpaid, Other
- Employees can apply for leave
- HR/Admin can approve/reject leaves
- Leave history and tracking
- Pending leave notifications

### Job Portal
- HR/Admin can create job postings
- Job fields: title, description, requirements, responsibilities, salary, location
- Employees can browse and apply for jobs
- Application tracking
- Status updates: Applied → Screening → Interview → Offer → Hired/Rejected
- Resume upload support

### Dashboards
- **Admin/HR Dashboard**: Full workforce overview, pending approvals, statistics
- **Employee Dashboard**: Personal attendance, leaves, applications

## Tech Stack

### Backend
- Python 3.10+
- Django 4.2+
- Django REST Framework
- SimpleJWT (Authentication)
- MySQL
- django-filter

### Frontend
- React 18
- React Router DOM 6
- Axios
- Custom CSS (Modern UI)

## Project Structure

```
ems/
├── ems_project/           # Django project settings
├── users/                 # User authentication app
├── employees/             # Employee management app
├── hrm/                   # HR Management app
│   ├── models.py          # Attendance, Leave, Job, JobApplication
│   ├── views.py           # ViewSets and APIs
│   ├── serializers.py     # API serializers
│   ├── permissions.py     # Custom permissions
│   └── urls.py            # URL routing
├── frontend/              # React frontend
│   ├── src/
│   │   ├── pages/         # Dashboard, Attendance, Leave, Jobs
│   │   ├── components/    # Layout, Modals, Toast
│   │   ├── services/     # API services
│   │   └── context/      # Auth context
│   └── package.json
├── manage.py
└── requirements.txt
```

## Installation

### Backend Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure MySQL
# Create database: CREATE DATABASE hrms CHARACTER SET utf8mb4;

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run server
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register/` | Register user |
| POST | `/api/users/login/` | Login |
| POST | `/api/users/logout/` | Logout |
| POST | `/api/users/token/refresh/` | Refresh token |
| GET | `/api/users/profile/` | Get profile |
| PATCH | `/api/users/profile/` | Update profile |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/hrm/attendances/check_in/` | Check in |
| POST | `/api/hrm/attendances/check_out/` | Check out |
| GET | `/api/hrm/attendances/today/` | Today's attendance |
| GET | `/api/hrm/attendances/` | List all |
| GET | `/api/hrm/attendances/summary/` | Attendance summary |

### Leave Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hrm/leaves/` | List leaves |
| POST | `/api/hrm/leaves/` | Apply for leave |
| POST | `/api/hrm/leaves/{id}/approve/` | Approve leave |
| POST | `/api/hrm/leaves/{id}/reject/` | Reject leave |

### Job Portal
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hrm/jobs/` | List active jobs |
| POST | `/api/hrm/jobs/` | Create job (HR/Admin) |
| GET | `/api/hrm/jobs/{id}/` | Job details |
| GET | `/api/hrm/applications/` | List applications |
| POST | `/api/hrm/applications/` | Apply for job |
| POST | `/api/hrm/applications/{id}/update_status/` | Update status |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hrm/dashboard/` | Role-based dashboard |

## Role Permissions

| Feature | Admin | HR | Employee |
|---------|-------|-----|----------|
| Manage Employees | ✓ | ✓ | - |
| View All Employees | ✓ | ✓ | Own |
| Attendance (All) | ✓ | ✓ | Own |
| Check In/Out | ✓ | ✓ | ✓ |
| Approve Leaves | ✓ | ✓ | - |
| Manage Jobs | ✓ | ✓ | - |
| Apply for Jobs | ✓ | ✓ | ✓ |
| View Dashboard | ✓ | ✓ | ✓ |

## Attendance Rules

1. **Check-in Time**: 5:00 AM - 12:00 PM
2. **Check-out Time**: After 6:00 PM only
3. **One check-in per day**: Prevents duplicate entries
4. **Automatic Status**:
   - Before 9:15 AM → Present
   - After 9:15 AM → Late
   - No check-in → Absent (manual entry by HR)
5. **Working Hours**: Auto-calculated from check-in/check-out

## Leave Types

- Sick Leave
- Casual Leave
- Earned Leave
- Maternity Leave
- Paternity Leave
- Unpaid Leave
- Other

## Job Application Flow

1. **Applied** → Initial submission
2. **Screening** → Under review
3. **Interview** → Interview scheduled
4. **Offer** → Offer extended
5. **Hired/Rejected** → Final status

## Running in Production

1. Set `DEBUG=False` in settings
2. Use strong `SECRET_KEY`
3. Configure MySQL database
4. Use HTTPS
5. Set up proper `ALLOWED_HOSTS`
6. Use Gunicorn/uWSGI
7. Configure static file serving

## License

This project is open-source and available for educational and commercial use.
