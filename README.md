# QuizCraft

An AI-powered quiz platform with real-time multiplayer support.
Generate quizzes on any topic using Google Gemini, host live
quiz rooms, and compete on real-time leaderboards.

## Features

- 🧠 AI quiz generation on any topic (Google Gemini)
- 🏆 Live multiplayer quiz rooms with real-time leaderboard
- 🔐 JWT authentication + Google OAuth2 login
- 📊 Detailed results with AI explanations per question
- 🌐 Public/private rooms with optional password
- 👤 User profiles with attempt history
- ⚡ WebSocket powered live updates

## Project Structure
quizcraft/
├── quizcraft-backend/    # Spring Boot API
└── quizcraft-frontend/   # React App
## Quick Start

### Backend
```bash
cd quizcraft-backend
cp src/main/resources/application.properties.example \
   src/main/resources/application.properties
# Fill in your credentials
mvn spring-boot:run
```

### Frontend
```bash
cd quizcraft-frontend
npm install
npm run dev
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Zustand |
| Backend | Spring Boot 3.2, Java 17 |
| Database | MySQL 8 |
| Auth | JWT + Google OAuth2 |
| AI | Google Gemini API |
| Realtime | WebSocket (STOMP) |


## Author

Shashidhar Reddy