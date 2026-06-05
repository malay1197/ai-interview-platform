# 🤖 PrepAI — Full Stack AI Interview Preparation Platform

> AI-powered mock interviews, resume analysis, and performance analytics for engineering students.  
> Built with **React + Node.js + MongoDB + Google Gemini AI**

---

## 📁 Project Structure

```
ai-interview-platform/
├── backend/                    # Node.js + Express API
│   ├── controllers/
│   │   ├── authController.js       # Signup, login, profile
│   │   ├── resumeController.js     # PDF upload + AI analysis
│   │   ├── interviewController.js  # Question generation
│   │   ├── chatController.js       # Mock interview chatbot
│   │   └── dashboardController.js  # Analytics & stats
│   ├── models/
│   │   ├── User.js                 # User schema
│   │   ├── Resume.js               # Resume + AI analysis schema
│   │   └── InterviewSession.js     # Interview + messages schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── resume.js
│   │   ├── interview.js
│   │   ├── chat.js
│   │   └── dashboard.js
│   ├── middleware/
│   │   └── auth.js                 # JWT middleware
│   ├── utils/
│   │   ├── gemini.js               # Gemini AI helper
│   │   └── generateToken.js        # JWT generator
│   ├── server.js                   # Express app entry
│   ├── render.yaml                 # Render deployment config
│   └── .env.example
│
├── frontend/                   # React.js application
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── Sidebar.js      # Navigation + dark mode
│   │   │       ├── Layout.js       # Page layout wrapper
│   │   │       ├── Loader.js       # Loading components
│   │   │       └── ScoreBadge.js   # Score display
│   │   ├── pages/
│   │   │   ├── LandingPage.js      # Public homepage
│   │   │   ├── LoginPage.js
│   │   │   ├── SignupPage.js       # 2-step signup
│   │   │   ├── DashboardPage.js    # Analytics dashboard
│   │   │   ├── ResumePage.js       # Resume upload + analysis
│   │   │   ├── InterviewSetupPage.js # Interview type selection
│   │   │   ├── ChatPage.js         # AI mock interview chat
│   │   │   ├── HistoryPage.js      # Past sessions
│   │   │   └── ProfilePage.js      # Profile + password
│   │   ├── context/
│   │   │   ├── AuthContext.js      # JWT auth state
│   │   │   └── ThemeContext.js     # Dark/light mode
│   │   ├── utils/
│   │   │   └── api.js              # Axios instance
│   │   ├── App.js                  # Router + providers
│   │   └── index.css               # Global styles + CSS vars
│   ├── vercel.json                 # Vercel deployment config
│   └── .env.example
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier)
- Google Gemini API key (free at https://aistudio.google.com)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/ai-interview-platform.git
cd ai-interview-platform

# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install
```

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ai-interview-platform
JWT_SECRET=your_strong_random_secret_here
JWT_EXPIRE=7d
GEMINI_API_KEY=AIzaSy...your_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Configure Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm start
```

Open http://localhost:3000 🎉

---

## 🌐 Deployment Guide

### Backend → Render (Free)

1. Push code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo, select `/backend` as root
4. Build Command: `npm install`
5. Start Command: `node server.js`
6. Add environment variables:
   - `MONGODB_URI` → Your MongoDB Atlas connection string
   - `JWT_SECRET` → Any strong random string
   - `GEMINI_API_KEY` → Your Gemini API key
   - `FRONTEND_URL` → Your Vercel URL (after deploying frontend)
   - `NODE_ENV` → `production`
7. Deploy!

### Frontend → Vercel (Free)

1. Go to https://vercel.com → New Project
2. Import your GitHub repo, select `/frontend` as root
3. Add environment variable:
   - `REACT_APP_API_URL` → `https://your-backend.onrender.com/api`
4. Deploy!

### Database → MongoDB Atlas (Free)

1. Go to https://cloud.mongodb.com
2. Create free M0 cluster (512MB free)
3. Create database user
4. Add `0.0.0.0/0` to IP whitelist
5. Copy connection string to `MONGODB_URI`

---

## 🔌 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login with email/password |
| GET | `/api/auth/me` | Get current user (JWT required) |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |

### Resume
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/resume/upload` | Upload PDF + AI analysis |
| GET | `/api/resume/active` | Get current resume |
| GET | `/api/resume/all` | List all resumes |
| DELETE | `/api/resume/:id` | Delete resume |

### Interview
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/interview/generate` | Generate AI questions |
| GET | `/api/interview/sessions` | List sessions |
| GET | `/api/interview/session/:id` | Get session detail |
| DELETE | `/api/interview/session/:id` | Delete session |

### Chat
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/chat/message` | Send answer, get AI feedback |
| GET | `/api/chat/session/:id/history` | Get chat history |

### Dashboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/dashboard/stats` | Get all analytics |

---

## 🗄️ Database Schemas

### User
```
name, email, password (hashed), college, degree, graduationYear,
targetRole, skills[], totalInterviews, averageScore, createdAt
```

### Resume
```
user (ref), fileName, rawText, analysis: {
  skills[], projects[], experience[], education[],
  strengths[], weaknesses[], improvements[],
  overallScore (0-100), summary
}, isActive, uploadedAt
```

### InterviewSession
```
user (ref), resume (ref), type, company, role, status,
questions[{ question, type, difficulty, expectedAnswer }],
messages[{ role, content, feedback, score, timestamp }],
scores[{ questionIndex, score, feedback }],
overallScore, weakTopics[], strongTopics[], finalFeedback,
duration, startedAt, completedAt
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Tailwind CSS |
| Charts | Recharts |
| Markdown | react-markdown |
| Notifications | react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| AI | Google Gemini 1.5 Flash |
| PDF Parsing | pdf-parse |
| File Upload | Multer |
| Security | Helmet, CORS, express-rate-limit |
| Frontend Deploy | Vercel |
| Backend Deploy | Render |
| DB Hosting | MongoDB Atlas |

---

## ✨ Features

- ✅ JWT Authentication (signup/login/profile)
- ✅ Password hashing with bcryptjs
- ✅ PDF Resume upload + AI text extraction
- ✅ AI resume analysis (skills, strengths, weaknesses, score)
- ✅ AI interview question generation (technical/HR/company-specific/mixed)
- ✅ Real-time AI mock interview chatbot
- ✅ Per-answer scoring (1-10) and detailed feedback
- ✅ Interview completion with final report
- ✅ Dashboard with charts (score trends, type distribution)
- ✅ Weak topic identification
- ✅ Interview history with filters
- ✅ Dark/Light mode toggle
- ✅ Responsive design (mobile + desktop)
- ✅ Loading animations and toast notifications
- ✅ Rate limiting and security headers

---

## 📝 Getting a Gemini API Key

1. Go to https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key to your `.env` file

The free tier includes generous limits suitable for development and portfolio use.

---

## 📄 License

MIT — Free to use for educational and portfolio purposes.

Built with ❤️ for engineering students preparing for placements.
