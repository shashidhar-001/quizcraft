# QuizCraft — Frontend

React frontend for QuizCraft, an AI-powered quiz platform.

## Tech Stack

- React 18 + Vite
- React Router DOM
- Axios (with JWT interceptor)
- Zustand (state management)
- STOMP.js + SockJS (WebSocket)
- React Hot Toast

## Project Structure
src/
├── api/           # Axios instance with interceptors
├── components/    # Reusable components (Leaderboard etc)
├── hooks/         # Custom hooks (useQuizSocket)
├── pages/         # One file per route
├── store/         # Zustand auth store
└── utils/         # Helper functions
## Pages

| Route | Page | Description |
|-------|------|-------------|
| / | HomePage | Dashboard with public rooms |
| /attempt | AttemptSetupPage | Solo quiz setup |
| /solo-quiz/:id | SoloQuizPage | Take a solo quiz |
| /solo-results/:id | SoloResultsPage | Solo quiz results |
| /host | HostSetupPage | Host quiz setup |
| /host-lobby/:code | HostLobbyPage | Pre-game lobby |
| /host-dashboard/:code | HostDashboardPage | Live host view |
| /quiz/:code | ParticipantQuizPage | Take multiplayer quiz |
| /join | JoinPage | Join by room code |
| /profile | ProfilePage | User profile |
| /login | LoginPage | Login |
| /register | RegisterPage | Register |

## Setup Instructions

### 1. Prerequisites
- Node.js 18+
- npm

### 2. Install dependencies
```bash
npm install
```

### 3. Configure backend URL
In `src/api/axiosInstance.js`, make sure baseURL points
to your backend:
```js
baseURL: "http://localhost:8080"
```

### 4. Run
```bash
npm run dev
```

App starts at `http://localhost:5173`

## Environment Variables for Production

Create `.env.production`:
VITE_API_URL=https://your-backend-url.com

Then update `axiosInstance.js`:
```js
baseURL: import.meta.env.VITE_API_URL
```