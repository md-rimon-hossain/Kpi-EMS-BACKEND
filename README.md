# Polytechnic Employee & Leave Management System - Backend

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- MongoDB 5.0+

### Installation

1. **Install dependencies:**

```powershell
npm install
```

2. **Setup environment variables:**

```powershell
Copy-Item .env.example .env
```

Edit `.env` and configure your settings.

3. **Start MongoDB:**
   Make sure MongoDB is running on your system.

4. **Run development server:**

```powershell
npm run dev
```

5. **Build for production:**

```powershell
npm run build
npm start
```

## 🔐 System Initialization

Initialize the complete system with one command:

```powershell
npm run init:system
```

This will automatically create:

- ✅ **Super Admin** (admin@college.com / admin123)
- ✅ **5 Departments**: CST, EST, MST, General Branch, Register Branch
- ✅ **9 Labs**: 3 labs for each technical department

**Alternative Commands:**

```powershell
npm run init              # Only super admin
npm run init:departments  # Only Register & General branches
```

⚠️ **Change default credentials immediately after first login!**

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/change-password` - Change password (authenticated)
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PUT /api/users/:id/leave-balance` - Update leave balance

### Departments

- `GET /api/departments` - Get all departments
- `GET /api/departments/:id` - Get department by ID
- `POST /api/departments` - Create department
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Leaves

- `POST /api/leaves` - Apply for leave
- `GET /api/leaves/my-leaves` - Get my leave requests
- `GET /api/leaves/pending/chief` - Get pending leaves for chief
- `GET /api/leaves/pending/principal` - Get pending leaves for principal
- `GET /api/leaves` - Get all leaves (admin)
- `GET /api/leaves/department/:departmentId` - Get leaves by department
- `PUT /api/leaves/:id/review/chief` - Review by chief instructor
- `PUT /api/leaves/:id/review/principal` - Review by principal
- `GET /api/leaves/:id` - Get leave by ID

## 👥 User Roles

1. **Super Admin** - System initialization and full control
2. **Principal** - Final leave approver, can extend leave days
3. **General Shakha** - Manages employees and departments
4. **Chief Instructor** - Reviews department leave requests
5. **Instructor/Employee** - Applies for leave

## 🏖️ Leave Workflow

1. **Instructor** applies for leave → Chief Instructor reviews
2. **Chief approves** → Principal for final approval
3. **Chief Instructor** applies → Directly to Principal
4. **Principal** can approve/reject and extend leave days

## 🛡️ Security Features

- JWT authentication with access and refresh tokens
- Password hashing with bcrypt
- Rate limiting
- Helmet security headers
- CORS protection
- Input validation
- Role-based access control

## 📧 Email Notifications

Configure SMTP settings in `.env` for:

- Password reset emails
- Leave application notifications
- Leave approval/rejection notifications

## 🗄️ Database Models

### User

- Basic info (name, email, password, role)
- Department reference
- Leave balance (default 21 days)
- Active status

### Department

- Name and code
- Chief Instructor reference
- Description

### Leave

- Employee and department references
- Leave type and dates
- Status (pending, approved_by_chief, approved, rejected)
- Review information (chief and principal)
- Extension flag

## 🔧 Scripts

```powershell
npm run dev      # Development with auto-reload
npm run build    # Build TypeScript to JavaScript
npm start        # Start production server
```

## 📦 Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Security:** bcrypt, helmet, cors
- **Validation:** express-validator
- **Email:** nodemailer

## 📝 Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/polytechnic_ems

JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@polytechnic.edu

SUPER_ADMIN_EMAIL=admin@college.com
SUPER_ADMIN_PASSWORD=admin123

FRONTEND_URL=http://localhost:3000
```

## 🚨 Important Notes

1. Change default Super Admin credentials after first login
2. Configure email settings for notifications
3. Use strong JWT secrets in production
4. Enable MongoDB authentication in production
5. Set up proper CORS origins
6. Use HTTPS in production

## 📄 License

Proprietary - Polytechnic College
