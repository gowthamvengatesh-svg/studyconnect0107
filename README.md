# 📚 StudyConnect AI

A full-stack collaborative learning platform where students can study together in groups, get help from an AI tutor privately, create and take quizzes, summarize notes, and generate personalized study plans.

> **"No question is too basic. Learn together, ask freely."**

![Tech Stack](https://img.shields.io/badge/Stack-MERN-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 1. Study Groups 👥
- Create or join subject-based study groups (Circuit Theory, Maths, Data Structures, etc.)
- Real-time group chat powered by Socket.io
- See member count and message history
- No more studying alone!

### 2. AI Tutor 🤖
- Private, judgement-free AI chatbot
- Ask **anything** — basic questions welcome!
- Powered by OpenAI GPT-3.5 Turbo (with smart fallback mode)
- Quick question suggestions for common topics

### 3. Quizzes 📝
- Interactive quiz system with multiple choice questions
- Instant feedback with color-coded correct/wrong answers
- Detailed explanations for every question
- Track your score and attempts

### 4. AI Tools 🛠️
- **Summarizer**: Paste long notes → get clean bullet points
- **Auto Quiz Generator**: Convert study material into MCQ questions automatically

### 5. Study Planner 📅
- Enter exam date, topics, and study hours
- AI generates a day-by-day personalized schedule
- Visual grid showing theory vs practice hours
- Track days remaining until exam

---

## 🏗️ Tech Stack

### Backend
- **Node.js** + **Express.js** — REST API
- **MongoDB** + **Mongoose** — Database
- **Socket.io** — Real-time chat
- **JWT** — Authentication
- **OpenAI API** — AI tutor & tools
- **bcryptjs** — Password hashing

### Frontend
- **React 18** + **Vite** — UI framework
- **React Router** — Client-side routing
- **Tailwind CSS** — Styling
- **Axios** — HTTP client
- **Socket.io-client** — Real-time connection
- **Lucide React** — Icons

---

## 🚀 Quick Start (Docker)

The fastest way to run the entire stack:

```bash
# 1. Clone the repo
git clone <repo-url>
cd studyconnect-ai

# 2. Set your OpenAI API key (optional - fallback works without it)
export OPENAI_API_KEY=your_key_here

# 3. Start everything with Docker Compose
docker-compose up --build

# 4. Open http://localhost in your browser
# 5. Seed demo data:
docker exec studyconnect-backend node src/utils/seed.js
```

Services will be available at:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

---

## 🚀 Manual Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- OpenAI API key (optional — fallback mode works without it)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/studyconnect
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start the server:
```bash
npm run dev
```

Seed demo data:
```bash
npm run seed
```

### 2. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 🔑 Demo Accounts

After running `npm run seed`, you can log in with:

| Email | Password |
|-------|----------|
| alex@example.com | password123 |
| priya@example.com | password123 |
| rahul@example.com | password123 |

---

## 📁 Project Structure

```
studyconnect-ai/
├── backend/
│   ├── server.js              # Entry point + Socket.io
│   ├── Dockerfile             # Backend container
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js          # MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js        # User schema
│   │   │   ├── Group.js       # Study group schema
│   │   │   ├── Message.js     # Chat message schema
│   │   │   ├── Quiz.js        # Quiz schema
│   │   │   └── StudyPlan.js   # Study plan schema
│   │   ├── routes/
│   │   │   ├── auth.js        # Auth routes (login/register)
│   │   │   ├── groups.js      # Group CRUD + messages
│   │   │   ├── messages.js    # Message creation
│   │   │   ├── quizzes.js     # Quiz CRUD
│   │   │   ├── ai.js          # AI chat/summarize/quizgen
│   │   │   └── planner.js     # Study plan CRUD
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT protection
│   │   └── utils/
│   │       ├── openai.js      # OpenAI integration
│   │       └── seed.js        # Demo data seeder
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main app + routing
│   │   ├── main.jsx             # Entry point
│   │   ├── index.css            # Tailwind + global styles
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  # Global auth state
│   │   │   └── ToastContext.jsx # Toast notifications
│   │   ├── services/
│   │   │   └── api.js           # Axios instance
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Top navigation
│   │   │   ├── Sidebar.jsx      # Left sidebar
│   │   │   └── ProtectedRoute.jsx
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Register.jsx
│   │       ├── Dashboard.jsx
│   │       ├── Groups.jsx
│   │       ├── GroupChat.jsx
│   │       ├── AITutor.jsx
│   │       ├── Quizzes.jsx
│   │       ├── Tools.jsx
│   │       ├── Planner.jsx
│   │       └── NotFound.jsx
│   ├── Dockerfile               # Frontend container (nginx)
│   ├── nginx.conf               # Nginx reverse proxy config
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── docker-compose.yml           # Full stack orchestration
├── StudyConnect_API.postman_collection.json
├── README.md
└── .gitignore
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Groups
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/groups` | List all groups |
| POST | `/api/groups` | Create group |
| POST | `/api/groups/:id/join` | Join group |
| GET | `/api/groups/:id/messages` | Get messages |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/messages` | Send message |

### Quizzes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quizzes` | List quizzes |
| POST | `/api/quizzes` | Create quiz |
| POST | `/api/quizzes/:id/attempt` | Record attempt |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/chat` | Chat with AI |
| POST | `/api/ai/summarize` | Summarize text |
| POST | `/api/ai/generate-quiz` | Generate quiz |

### Planner
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/plans` | Get plans |
| POST | `/api/plans` | Create plan |
| DELETE | `/api/plans/:id` | Delete plan |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

---

## 🧪 Testing with Postman

Import `StudyConnect_API.postman_collection.json` into Postman. The collection includes:
- All API endpoints with example requests
- Environment variables for `base_url`, `token`, `group_id`, etc.
- Pre-configured auth headers

---

## 🎯 Future Enhancements

- [ ] File sharing in group chats (PDFs, images)
- [ ] Voice messages
- [ ] Quiz leaderboard and streaks
- [ ] Push notifications for new messages
- [ ] Dark mode toggle
- [ ] Mobile app (React Native)
- [ ] Collaborative whiteboard
- [ ] Video study rooms
- [ ] OAuth (Google/GitHub login)
- [ ] Email notifications for exam reminders

---

## 📝 License

MIT License — feel free to use this for your own projects!

---

Built with 💚 for students who were once too shy to ask.
