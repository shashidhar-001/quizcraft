# QuizCraft — Backend

Spring Boot backend for QuizCraft, an AI-powered quiz platform
with real-time multiplayer support.

## Tech Stack

- Java 17
- Spring Boot 3.2
- Spring Security + JWT
- Spring WebSocket (STOMP)
- Google OAuth2
- MySQL + Spring Data JPA
- Gemini AI API

## Project Structure
src/main/java/com/shashidhar/quizcraft/
├── config/          # Security, WebSocket, CORS
├── controller/      # REST API endpoints
├── service/         # Business logic
├── repository/      # JPA interfaces
├── model/           # Entity classes
├── dto/             # Request/Response objects
├── security/        # JWT filter, UserDetailsService
└── util/            # JwtUtil, helpers

## Setup Instructions

### 1. Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.0+

### 2. Database Setup
Create the database in MySQL:
```sql
CREATE DATABASE quizcraft_db;
```

Then run all table creation scripts from `database/schema.sql`

### 3. Configuration
Copy the example properties file and fill in your values:
```bash
cp src/main/resources/application.properties.example \
   src/main/resources/application.properties
```

Fill in:
- MySQL credentials
- JWT secret (generate using the util method in JwtUtil.java)
- Gemini API key from https://ai.google.dev
- Google OAuth2 credentials from https://console.cloud.google.com

### 4. Run
```bash
mvn spring-boot:run
```

Server starts at `http://localhost:8080`

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login with email/password |
| GET | /api/auth/me | Get current user |

### Quiz
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/quiz/generate | Generate hosted quiz with AI |
| POST | /api/quiz/solo | Generate solo quiz with AI |
| GET | /api/quiz/:id | Get quiz by ID |
| GET | /api/quiz/my | Get my quizzes |
| POST | /api/quiz/replace-question | Replace a question with AI |
| DELETE | /api/quiz/question/:id | Delete a question |

### Room
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/room/create | Create a quiz room |
| POST | /api/room/join | Join a room |
| POST | /api/room/start/:code | Start the quiz |
| GET | /api/room/:code | Get room info |
| GET | /api/room/public | Get public waiting rooms |
| GET | /api/room/my-hosted | Get my hosted rooms |
| PATCH | /api/room/:code/password | Update room password |
| DELETE | /api/room/:code/participants/:id | Remove participant |

### Attempt
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/attempt/submit | Submit multiplayer attempt |
| POST | /api/attempt/submit-solo | Submit solo attempt |
| GET | /api/attempt/:id/result | Get attempt result |
| GET | /api/attempt/leaderboard/:roomId | Get leaderboard |

### Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/profile | Get my profile |
| PUT | /api/profile | Update my profile |

## WebSocket

Connect to `ws://localhost:8080/ws` using SockJS + STOMP.

Subscribe to:
- `/topic/room/{roomCode}/events` — room events
- `/topic/room/{roomId}/leaderboard` — live leaderboard

## Environment Variables for Production

Set these as environment variables when deploying:
- `DB_URL`
- `DB_USER`  
- `DB_PASS`
- `JWT_SECRET`
- `GEMINI_KEY`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`