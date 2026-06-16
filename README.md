# Online Internship Management System

A comprehensive web-based platform for managing the complete internship lifecycle — from posting opportunities to issuing certificates. Supports three user roles: **Admin**, **Company**, and **Student**.

Built with **React**, **Node.js/Express**, and **MySQL**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [User Roles & Permissions](#user-roles--permissions)
- [Usage Guide](#usage-guide)
- [Security](#security)
- [Troubleshooting](#troubleshooting)

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React 18, Tailwind CSS, Material UI, Framer Motion, React Router DOM 6, Axios, React Bootstrap, React Icons |
| Backend     | Node.js, Express 4, MySQL2, JWT, bcrypt, Multer, PDFKit |
| Database    | MySQL 8.0+                        |
| Dev Tools   | Nodemon, React Scripts 5          |

---

## Features

### Authentication & Authorization
- JWT-based login/registration for Student, Company, and Admin roles
- Password hashing with bcrypt
- Role-based access control (RBAC) with protected routes

### Internship Management
- Companies post, edit, and close internship listings
- Students browse and search available internships
- Detailed internship view with skills, stipend, duration, and location

### Application Tracking
- Students apply with resume and cover letter
- Companies review, approve, or reject applications
- Real-time application status tracking

### Attendance Management
- Daily attendance marking (Present / Absent / Leave)
- Leave request submission and approval workflow
- Attendance history and summary reports

### Performance Evaluation
- Multi-criteria evaluation (Technical Skills, Communication, Teamwork, Punctuality, Proactiveness)
- Company-side evaluation forms
- Student-side performance dashboard

### Assessments
- Competency-based assessments (Performance, Competency, Project)
- Scoring system (0–100) with detailed comments
- Assessment review workflow

### Certificate Generation
- Automated certificate generation with PDFKit
- Unique certificate numbers
- Issuance levels: Standard, Merit, Distinction
- Certificate status tracking (Generated → Issued → Expired/Revoked)

### Report Submission
- Students submit internship completion reports
- Companies review and approve/reject with feedback

### Dashboards & Analytics
- Role-specific dashboards with key metrics
- Admin analytics with system-wide statistics
- Visual data representation

### Admin Panel
- User management (view all users)
- System-wide internship and application oversight
- Audit logs and system settings
- Profile management

### Announcement Module ⭐⭐⭐⭐
- Admin posts campus-wide updates for students and companies
- **Placement News** — placement drives, results, and hiring updates
- **Internship Alerts** — new openings, deadlines, and application reminders
- **Events** — workshops, career fairs, and campus events
- Priority levels (Normal, Important, Urgent) and pin-to-top support
- Students and companies browse announcements with category filters and stats

### Dark Mode ⭐⭐⭐⭐⭐
- Toggle between **☀ Light Mode** and **🌙 Dark Mode** from the header
- Preference saved in browser (`localStorage`) and respects system theme on first visit
- Smooth transitions across layout, cards, sidebar, and MUI components

### UI Design Framework ⭐⭐⭐⭐⭐
Built with a modern, professional stack:

| Layer | Technology |
|-------|------------|
| UI Library | **React 18** |
| Styling | **Tailwind CSS** + CSS variables |
| Components | **Material UI (MUI)** |
| Animations | **Framer Motion** |

**Color Palette — Option 1 (Professional)**

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#2563EB` | Buttons, links, active states |
| Secondary | `#0F172A` | Header, sidebar, headings |
| Background | `#F8FAFC` | Page background (light mode) |
| Cards | `#FFFFFF` | Cards, panels, modals |
| Success | `#22C55E` | Approved, completed states |
| Warning | `#F59E0B` | Pending, caution states |
| Error | `#EF4444` | Rejected, delete actions |

Theme files: `frontend/src/theme/appTheme.js`, `frontend/src/context/ThemeContext.js`

### AI Resume Analyzer ⭐⭐⭐⭐⭐
- Auto-extracts skills from PDF resumes using a lightweight, robust text parser
- Automatically matches resume skills against internship required skills
- Displays exact match percentages (e.g. 85%, 90%)
- Provides detailed categories (matched, missing, additional skills) and helpful personalized recommendations

---

## Project Structure

```
internship_management/
├── backend/
│   ├── config/
│   │   └── database.js                # MySQL connection pool
│   ├── controllers/
│   │   ├── analyticsController.js     # Dashboard statistics
│   │   ├── announcementController.js  # Announcement CRUD & stats
│   │   ├── applicationController.js   # Application CRUD
│   │   ├── assessmentController.js    # Assessment management
│   │   ├── attendanceController.js    # Attendance & leave
│   │   ├── authController.js          # Login, register, profile
│   │   ├── certificateController.js   # Certificate generation
│   │   ├── internshipController.js    # Internship CRUD
│   │   ├── performanceController.js   # Performance evaluations
│   │   ├── reportController.js        # Report management
│   │   └── resumeAnalyzerController.js # AI Resume skill matching & parsing
│   ├── middleware/
│   │   └── auth.js                    # JWT verification & role guards
│   ├── models/                        # Data models
│   ├── routes/                        # Express route definitions
│   │   └── resumeAnalyzerRoutes.js    # AI Resume route definition
│   ├── uploads/                       # File upload directory
│   ├── utils/                         # Utility functions
│   ├── .env                           # Environment variables
│   ├── package.json
│   └── server.js                      # Express entry point (port 5001)
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── Footer.js
│       │   ├── Header.js
│       │   ├── Navbar.js
│       │   └── Sidebar.js
│       ├── context/
│       │   ├── AuthContext.js         # Auth state management
│       │   └── ThemeContext.js        # Light/dark mode + MUI theme
│       ├── theme/
│       │   └── appTheme.js            # MUI theme & color palette
│       ├── components/
│       │   └── ThemeToggle.js         # Light/dark mode toggle
│       ├── pages/
│       │   ├── AdminDashboard.js      # Admin panel
│       │   ├── AdminAnalytics.js      # Admin analytics
│       │   ├── AdminUsers.js          # User management
│       │   ├── AdminInternships.js    # Internship oversight
│       │   ├── AdminApplications.js   # Application oversight
│       │   ├── AdminReports.js        # Report oversight
│       │   ├── AdminAnnouncements.js  # Post & manage announcements
│       │   ├── AdminSettings.js       # System settings
│       │   ├── AdminProfile.js        # Admin profile
│       │   ├── CompanyDashboard.js     # Company dashboard
│       │   ├── CompanyHome.js         # Company home
│       │   ├── CompanyApplications.js # Company applications
│       │   ├── CompanyAttendance.js   # Manage attendance
│       │   ├── CreateInternship.js    # Post internship
│       │   ├── EditInternship.js      # Edit internship
│       │   ├── StudentDashboard.js    # Student dashboard
│       │   ├── StudentPage.js         # Student home
│       │   ├── InternshipList.js      # Browse internships
│       │   ├── InternshipDetail.js    # Internship details
│       │   ├── MyApplications.js      # Track applications
│       │   ├── MyPerformance.js       # View performance
│       │   ├── Attendance.js          # Attendance view
│       │   ├── Assessment.js          # Assessments
│       │   ├── Certificate.js         # Certificates
│       │   ├── PerformanceEvaluation.js
│       │   ├── Reports.js             # Report submission
│       │   ├── Announcements.js       # View announcements (student/company)
│       │   ├── ResumeAnalyzer.js      # AI Resume Upload & Analysis page
│       │   ├── Profile.js             # User profile
│       │   ├── Login.js               # Login page
│       │   ├── Register.js            # Registration page
│       │   ├── Home.js                # Landing page
│       │   └── ...
│       ├── services/
│       │   └── apiService.js          # API client (Axios)
│       ├── styles/                    # CSS files per page/component
│       └── utils/                     # Utility functions
│
└── internship_php/                    # Legacy PHP version (reference)
```

---

## Prerequisites

- **Node.js** v14 or higher
- **npm** (comes with Node.js)
- **MySQL Server** v8.0 or higher

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd internship_management
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Set Up MySQL Database

Start MySQL and create the database:

```bash
# macOS (Homebrew)
brew install mysql
brew services start mysql

# Create the database
mysql -u root -e "CREATE DATABASE IF NOT EXISTS internship_management;"
```

> **Note:** Tables are automatically created when the backend starts for the first time.

### 5. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=internship_management
PORT=5000
JWT_SECRET=your_secret_key_here
```

> **Security:** Always change `DB_PASSWORD` and `JWT_SECRET` for production.

---

## Running the Application

### Start the Backend

```bash
cd backend
npm start
# Or with auto-reload for development:
npm run dev
```

Backend runs at: **http://localhost:5000**

### Start the Frontend

Open a new terminal:

```bash
cd frontend
npm start
```

Frontend runs at: **http://localhost:3000**

---

## API Endpoints

### Authentication
| Method | Endpoint               | Description         | Access       |
|--------|------------------------|---------------------|--------------|
| POST   | `/api/auth/register`   | Register new user   | Public       |
| POST   | `/api/auth/login`      | User login          | Public       |
| GET    | `/api/auth/profile`    | Get user profile    | Authenticated|
| PUT    | `/api/auth/profile`    | Update profile      | Authenticated|

### Internships
| Method | Endpoint                       | Description              | Access          |
|--------|--------------------------------|--------------------------|-----------------|
| POST   | `/api/internships`             | Create internship        | Company / Admin |
| GET    | `/api/internships`             | List all internships     | Authenticated   |
| GET    | `/api/internships/company`     | Company's internships    | Company         |
| GET    | `/api/internships/:id`         | Internship details       | Authenticated   |
| PUT    | `/api/internships/:id`         | Update internship        | Company / Admin |
| DELETE | `/api/internships/:id`         | Delete internship        | Company / Admin |
| PATCH  | `/api/internships/:id/status`  | Toggle open/closed       | Company / Admin |

### Applications
| Method | Endpoint                                    | Description                 | Access          |
|--------|---------------------------------------------|-----------------------------|-----------------|
| POST   | `/api/applications`                         | Submit application          | Student         |
| GET    | `/api/applications`                         | Student's applications      | Student         |
| GET    | `/api/applications/internship/:id`          | Applications for internship | Company / Admin |
| PATCH  | `/api/applications/:id/status`              | Approve/Reject              | Company / Admin |
| DELETE | `/api/applications/:id`                     | Withdraw application        | Student         |

### AI Resume Analyzer
| Method | Endpoint                                    | Description                 | Access          |
|--------|---------------------------------------------|-----------------------------|-----------------|
| POST   | `/api/resume-analyzer/analyze/:internshipId` | Analyze resume PDF & match  | Student         |

### Reports
| Method | Endpoint                              | Description           | Access          |
|--------|---------------------------------------|-----------------------|-----------------|
| POST   | `/api/reports`                        | Submit report         | Student         |
| GET    | `/api/reports`                        | Student's reports     | Student         |
| GET    | `/api/reports/internship/:id`         | Reports for internship| Company / Admin |
| PATCH  | `/api/reports/:id/status`             | Approve/Reject        | Company / Admin |
| DELETE | `/api/reports/:id`                    | Delete report         | Student         |

### Announcements
| Method | Endpoint                         | Description                    | Access          |
|--------|----------------------------------|--------------------------------|-----------------|
| GET    | `/api/announcements`             | List announcements (filterable)| Authenticated   |
| GET    | `/api/announcements/stats`       | Category & pin statistics      | Authenticated   |
| GET    | `/api/announcements/:id`         | Announcement details           | Authenticated   |
| POST   | `/api/announcements`             | Create announcement            | Admin           |
| PUT    | `/api/announcements/:id`         | Update announcement            | Admin           |
| PATCH  | `/api/announcements/:id/pin`     | Toggle pin status              | Admin           |
| DELETE | `/api/announcements/:id`         | Delete announcement            | Admin           |

Query params for `GET /api/announcements`: `category` (`placement_news`, `internship_alert`, `event`, `general`), `priority` (`normal`, `important`, `urgent`), `limit`.

### Attendance
| Method | Endpoint                  | Description              | Access          |
|--------|---------------------------|--------------------------|-----------------|
| POST   | `/api/attendance`         | Mark attendance          | Student         |
| GET    | `/api/attendance`         | Get attendance records   | Authenticated   |
| POST   | `/api/attendance/leave`   | Submit leave request     | Student         |
| PATCH  | `/api/attendance/leave/:id` | Approve/Reject leave   | Company / Admin |

### Performance
| Method | Endpoint                  | Description                | Access          |
|--------|---------------------------|----------------------------|-----------------|
| POST   | `/api/performance`        | Submit evaluation          | Company / Admin |
| GET    | `/api/performance`        | Get evaluations            | Authenticated   |

### Assessments
| Method | Endpoint                    | Description              | Access          |
|--------|-----------------------------|--------------------------|-----------------|
| POST   | `/api/assessments`          | Create assessment        | Company / Admin |
| GET    | `/api/assessments`          | Get assessments          | Authenticated   |
| GET    | `/api/assessments/:id`      | Assessment details       | Authenticated   |

### Certificates
| Method | Endpoint                       | Description             | Access          |
|--------|--------------------------------|-------------------------|-----------------|
| POST   | `/api/certificates`            | Generate certificate    | Company / Admin |
| GET    | `/api/certificates`            | List certificates       | Authenticated   |
| GET    | `/api/certificates/:id`        | Certificate details     | Authenticated   |

### Analytics
| Method | Endpoint                       | Description             | Access          |
|--------|--------------------------------|-------------------------|-----------------|
| GET    | `/api/analytics/dashboard`     | Dashboard statistics    | Authenticated   |
| GET    | `/api/analytics/applications`  | Application statistics  | Authenticated   |

---

## Database Schema

The backend automatically creates the following tables on first run:

| Table                      | Description                              |
|----------------------------|------------------------------------------|
| `users`                    | User accounts (admin, company, student)  |
| `internships`              | Internship listings                      |
| `applications`             | Student applications to internships      |
| `reports`                  | Internship completion reports            |
| `attendance`               | Daily attendance records                 |
| `leave_requests`           | Leave request submissions                |
| `performance_evaluations`  | Multi-criteria performance scores        |
| `assessments`              | Competency-based assessments             |
| `certificates`             | Generated internship certificates        |
| `announcements`            | Admin announcements (news, alerts, events)|

---

## User Roles & Permissions

### Student
- Browse and apply to internships
- Track application status
- Mark daily attendance and request leave
- View performance evaluations and assessments
- Submit completion reports
- View and download certificates
- Read placement news, internship alerts, and events
- Personal dashboard with progress stats

### Company
- Post, edit, and close internship listings
- Review and approve/reject applications
- Manage intern attendance and leave requests
- Evaluate intern performance
- Create assessments and issue certificates
- View admin announcements (placement news, alerts, events)
- Company dashboard with analytics

### Admin
- Full system oversight
- Manage all users, internships, applications, and reports
- Post announcements (placement news, internship alerts, events)
- System-wide analytics and audit logs
- System settings and configuration
- Admin profile management

---

## Usage Guide

### For Students
1. **Register** — Create a student account
2. **Browse** — Explore available internships
3. **Apply** — Submit applications with your resume
4. **Track** — Monitor application status in "My Applications"
5. **Attend** — Mark daily attendance during the internship
6. **Report** — Submit your completion report
7. **Certificate** — Download your internship certificate
8. **Announcements** — Check placement news, internship alerts, and events

### For Companies
1. **Register** — Create a company account
2. **Post** — Create new internship listings
3. **Review** — Approve or reject student applications
4. **Track** — Manage intern attendance and leave
5. **Evaluate** — Submit performance reviews and assessments
6. **Certify** — Issue completion certificates
7. **Announcements** — Stay updated on placement news and campus events

### For Admins
1. **Monitor** — View system-wide metrics on the admin dashboard
2. **Manage** — Oversee users, internships, and applications
3. **Announce** — Post placement news, internship alerts, and events from **Announcements**
4. **Analyze** — Access detailed analytics and audit logs
5. **Configure** — Adjust system settings

---

## Security

- Password hashing with **bcrypt**
- **JWT** token-based authentication
- Role-based access control on all protected routes
- Parameterized SQL queries (SQL injection prevention)
- CORS protection
- Sensitive config via environment variables

---

## Troubleshooting

| Issue                    | Solution                                                      |
|--------------------------|---------------------------------------------------------------|
| Database connection error | Ensure MySQL is running and `.env` credentials are correct   |
| Port already in use      | Change `PORT` in `.env` or kill the process on that port      |
| Module not found         | Run `npm install` in both `backend/` and `frontend/`          |
| CORS errors              | Verify backend is running and frontend API URL matches        |

---

## Test Credentials

Register new accounts through the UI, or use these for testing:

| Role    | Email                 | Password      |
|---------|-----------------------|---------------|
| Student | student@example.com   | password123   |
| Company | company@example.com   | password123   |

---

## License

This project is open source and available for educational purposes.