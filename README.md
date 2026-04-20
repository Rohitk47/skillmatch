# 🚀 SkillMatch — AI-Powered Job Portal

> A next-generation job portal with AI-driven skill matching, mock interviews, career predictions, and gamification. Built with React, Node.js, MongoDB, and Claude AI (Anthropic).

---

## 📁 Project Structure

```
skillmatch-portal/
├── backend/
│   ├── config/          → db.js (MongoDB connection)
│   ├── controllers/     → authController, userController, jobController, aiController, recruiterController, testController
│   ├── middleware/      → auth.js (JWT), upload.js (Multer)
│   ├── models/          → User.js, Job.js, Test.js
│   ├── routes/          → authRoutes, userRoutes, jobRoutes, aiRoutes, recruiterRoutes, testRoutes, notificationRoutes
│   ├── utils/           → socketHandlers.js
│   ├── uploads/         → Resume files (auto-created)
│   ├── server.js        → Main Express server
│   └── .env.example     → Environment variable template
│
├── frontend/
│   ├── public/          → index.html
│   └── src/
│       ├── components/
│       │   ├── ai/      → ChatBot.js (floating AI assistant)
│       │   ├── common/  → Navbar, Sidebar, Layout, LoadingSpinner
│       │   └── jobs/    → JobCard.js
│       ├── context/     → AuthContext.js (global auth state)
│       ├── pages/       → All 16 page components
│       ├── services/    → api.js (Axios + all API calls)
│       ├── styles/      → index.css (global dark theme)
│       └── App.js       → Router + protected routes
│
├── package.json         → Root concurrently script
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Anthropic API key ([get one here](https://console.anthropic.com))

### 1. Clone & Install

```bash
git clone <repo>
cd skillmatch-portal
npm run install-all
```

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/skillmatch
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
ANTHROPIC_API_KEY=sk-ant-xxxx   ← YOUR KEY HERE
CLIENT_URL=http://localhost:3000
```

### 3. Run Development Server

```bash
# From root directory (runs both frontend + backend)
npm run dev

# OR separately:
npm run server    # Backend on :5000
npm run client    # Frontend on :3000
```

### 4. Seed Demo Data

After login, go to:
- **Jobs page** → Click "🌱 Seed Demo Jobs" button
- **Tests page** → Click "🌱 Load Demo Tests" button

---

## 🌐 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login |
| GET  | `/api/auth/me` | Current user |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/users/dashboard` | Dashboard stats |
| GET  | `/api/users/profile` | Full profile |
| PUT  | `/api/users/profile` | Update profile |
| POST | `/api/users/experience` | Add experience |
| POST | `/api/users/project` | Add project |
| POST | `/api/users/resume` | Upload resume |
| GET  | `/api/users/leaderboard` | Top users |

### Jobs
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/jobs` | List with filters |
| GET  | `/api/jobs/:id` | Job detail |
| POST | `/api/jobs/:id/apply` | Apply for job |
| POST | `/api/jobs/seed` | Seed demo jobs |

### AI Features
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ai/skill-gap` | Analyze skill gap |
| POST | `/api/ai/mock-interview` | Generate/evaluate interview |
| POST | `/api/ai/resume-improve` | Improve resume |
| POST | `/api/ai/career-path` | Predict career path |
| POST | `/api/ai/chat` | AI career chatbot |
| GET  | `/api/ai/job-matches` | AI job recommendations |
| POST | `/api/ai/generate-portfolio` | Generate portfolio HTML |

### Recruiter
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/recruiter/dashboard` | Recruiter stats |
| POST | `/api/recruiter/jobs` | Post new job |
| GET  | `/api/recruiter/jobs` | My job listings |
| PUT  | `/api/recruiter/jobs/:id` | Update job |
| DELETE | `/api/recruiter/jobs/:id` | Delete job |
| GET  | `/api/recruiter/jobs/:id/applicants` | View applicants |
| PUT  | `/api/recruiter/jobs/:jobId/applicants/:userId` | Update applicant status |

### Tests
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/tests` | List tests |
| GET  | `/api/tests/:id` | Test details |
| POST | `/api/tests/:id/submit` | Submit answers |
| POST | `/api/tests` | Create test (recruiter) |
| POST | `/api/tests/seed/demo` | Seed demo tests |

---

## ✨ Features Implemented

| Feature | Status |
|---------|--------|
| JWT Auth (Job Seeker + Recruiter) | ✅ |
| User Profile + Resume Upload | ✅ |
| AI Skill Gap Analyzer | ✅ |
| AI Mock Interview + Evaluation | ✅ |
| AI Resume Improver (ATS) | ✅ |
| AI Career Path Prediction | ✅ |
| AI Portfolio Generator | ✅ |
| Smart Job Matching | ✅ |
| Skill Assessment Tests | ✅ |
| Gamification (Points, Badges, Streaks) | ✅ |
| Leaderboard | ✅ |
| Recruiter Dashboard + Job Posting | ✅ |
| AI-ranked Applicant List | ✅ |
| Real-time Notifications (Socket.io) | ✅ |
| AI Career Chatbot | ✅ |
| Advanced Job Filters | ✅ |
| Dark Mode UI | ✅ |
| Mobile Responsive | ✅ |
| Freelance + Job Hybrid | ✅ |

---

## 🚀 Deployment (Render)

### Backend
1. Create new Web Service on Render
2. Build command: `npm install`
3. Start command: `node server.js`
4. Add environment variables from `.env`

### Frontend
1. Create Static Site on Render
2. Build command: `npm install && npm run build`
3. Publish directory: `build`
4. Set `REACT_APP_API_URL=https://your-backend.onrender.com/api`

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6 |
| Styling | Custom CSS (dark theme) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| AI | Anthropic Claude API |
| File Upload | Multer |
| Real-time | Socket.io |
| HTTP Client | Axios |

---

## 👨‍💻 Credits

Built as a college project demonstrating AI-powered web development with modern full-stack architecture.

**Stack:** React · Node.js · MongoDB · Claude AI · Socket.io
