# 🏛️ Smart Hostel Management System

A full-stack web application for digital hostel management with **role-based login**, **OTP verification**, **leave management**, and **complaint tracking**.

---

## 📦 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6           |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB (Mongoose ODM)              |
| Auth       | JWT (JSON Web Tokens) + bcryptjs    |
| OTP Email  | Nodemailer (Gmail)                  |
| OTP SMS    | Twilio                              |
| Styling    | Custom CSS (dark theme)             |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16 or higher
- **MongoDB** installed and running locally (`mongod`)
- **npm** or **yarn**

---

### Step 1: Clone / Extract the project

```bash
cd hostel-management
```

---

### Step 2: Setup Backend

```bash
cd backend
npm install
```

Copy and configure the environment file:
```bash
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=change_this_to_a_long_random_string

# For REAL email OTPs (Gmail App Password required)
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password

# For REAL SMS OTPs (Twilio account required)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE=+1234567890

# Set to true to skip real OTPs (OTPs printed to terminal instead)
DEV_MODE=true
```

> ⚠️ **For development/testing**: Keep `DEV_MODE=true` — OTPs will be printed to the terminal console instead of being sent.

Start the backend:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

Backend runs on: **http://localhost:5000**

A default warden account is auto-created:
- **Email:** `warden@hostel.com`
- **Password:** `warden123`

---

### Step 3: Setup Frontend

```bash
cd ../frontend
npm install
npm start
```

Frontend runs on: **http://localhost:3000**

---

## 👥 User Roles

### 🎓 Student
- Sign up with name, email, phone, roll number, room number
- Verify email + phone via OTP (both required)
- Apply for leave (with date range, reason, destination)
- Raise complaints (category, priority, description)
- Edit/delete pending requests
- Track status in real-time

### 👮 Warden (Admin)
- Login with pre-created credentials
- View dashboard with all statistics
- Approve / Reject leave applications with remarks
- Update complaint status: In Progress / Resolved / Rejected
- View all registered students

---

## 📋 Features

- ✅ **OTP Verification** — Email + SMS (both must be verified)
- ✅ **JWT Authentication** — Secure token-based sessions
- ✅ **Role-Based Access** — Student and Warden dashboards
- ✅ **Leave Management** — Apply, edit, delete, approve/reject
- ✅ **Complaint Tracking** — Raise, categorize, prioritize, resolve
- ✅ **Real-Time Status** — See status updates instantly
- ✅ **Student Directory** — Warden can view all students
- ✅ **Dashboard Analytics** — Stats cards for quick overview

---

## 🔧 Setting up Real OTPs

### Gmail (Email OTP)
1. Enable 2-Step Verification on your Google account
2. Go to: Google Account → Security → App Passwords
3. Generate an App Password for "Mail"
4. Use that 16-character password as `EMAIL_PASS` in `.env`
5. Set `DEV_MODE=false`

### Twilio (SMS OTP)
1. Sign up at https://www.twilio.com
2. Get your Account SID, Auth Token from the console
3. Get a Twilio phone number
4. Add these to `.env` and set `DEV_MODE=false`

---

## 📁 Project Structure

```
hostel-management/
├── backend/
│   ├── models/
│   │   ├── User.js         # User schema (student/warden)
│   │   ├── Leave.js        # Leave application schema
│   │   └── Complaint.js    # Complaint schema
│   ├── routes/
│   │   ├── auth.js         # Signup, login, OTP routes
│   │   ├── leave.js        # Leave CRUD + warden actions
│   │   ├── complaint.js    # Complaint CRUD + warden actions
│   │   └── warden.js       # Dashboard stats, student list
│   ├── middleware/
│   │   └── auth.js         # JWT auth + warden-only middleware
│   ├── utils/
│   │   └── otp.js          # OTP generation, storage, email/SMS
│   ├── server.js           # Express app entry point
│   ├── .env                # Environment variables
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.js   # Auth state + Axios instance
    │   ├── components/
    │   │   └── Layout.js        # Sidebar navigation
    │   ├── pages/
    │   │   ├── Login.js         # Login page
    │   │   ├── Signup.js        # Registration with validation
    │   │   ├── VerifyOTP.js     # Email + Phone OTP verification
    │   │   ├── Dashboard.js     # Role-based dashboard
    │   │   ├── LeaveStudent.js  # Student leave management
    │   │   ├── ComplaintStudent.js  # Student complaint management
    │   │   ├── WardenLeaves.js  # Warden leave review
    │   │   ├── WardenComplaints.js  # Warden complaint management
    │   │   └── Students.js      # Student directory (warden)
    │   ├── App.js              # Routes setup
    │   ├── index.js            # React entry point
    │   └── index.css           # Global dark theme styles
    └── package.json
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register new student |
| POST | /api/auth/verify-email | Verify email OTP |
| POST | /api/auth/verify-phone | Verify phone OTP |
| POST | /api/auth/resend-otp | Resend OTP (email/phone) |
| POST | /api/auth/login | Login and get JWT |
| GET | /api/auth/me | Get current user |

### Leaves
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/leaves | Apply for leave (student) |
| GET | /api/leaves/my | My leave applications |
| PUT | /api/leaves/:id | Edit pending leave |
| DELETE | /api/leaves/:id | Delete pending leave |
| GET | /api/leaves/all | All leaves (warden) |
| PATCH | /api/leaves/:id/review | Approve/reject (warden) |

### Complaints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/complaints | Raise complaint (student) |
| GET | /api/complaints/my | My complaints |
| PUT | /api/complaints/:id | Edit pending complaint |
| DELETE | /api/complaints/:id | Delete pending complaint |
| GET | /api/complaints/all | All complaints (warden) |
| PATCH | /api/complaints/:id/review | Update status (warden) |

### Warden
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/warden/stats | Dashboard statistics |
| GET | /api/warden/students | All students |
| GET | /api/warden/recent | Recent activity |

---

## 🎓 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Warden | warden@hostel.com | warden123 |
| Student | (register yourself) | (set during signup) |

---

## 🛠️ Future Enhancements (as mentioned in project)

- 📩 Email/SMS notifications for status changes
- 📱 Mobile app (React Native)
- 🤖 AI-based complaint priority detection
- 📊 Analytics dashboard with charts
- 📄 Export leave/complaint reports as PDF

---

*Built for SRM Institute of Science and Technology — Smart Hostel Management System Project*
