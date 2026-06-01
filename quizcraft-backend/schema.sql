CREATE DATABASE IF NOT EXISTS quizcraft_db;
USE quizcraft_db;

CREATE TABLE users (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) UNIQUE NOT NULL,
  password    VARCHAR(255),
  google_id   VARCHAR(100) UNIQUE,
  auth_type   ENUM('local', 'google') NOT NULL DEFAULT 'local',
  role        ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
  avatar_url  VARCHAR(1000),
  created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE quizzes (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  topic         VARCHAR(200) NOT NULL,
  difficulty    ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL,
  num_questions INT NOT NULL DEFAULT 10,
  time_limit    INT NOT NULL,
  is_public     BOOLEAN DEFAULT TRUE,
  source        ENUM('solo','hosted') NOT NULL DEFAULT 'solo',
  created_by    BIGINT NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE questions (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  quiz_id        BIGINT NOT NULL,
  question_text  TEXT NOT NULL,
  question_type  ENUM('MCQ','TRUE_FALSE','SHORT_ANSWER')
                 NOT NULL DEFAULT 'MCQ',
  correct_answer VARCHAR(500) NOT NULL,
  explanation    TEXT,
  order_index    INT NOT NULL DEFAULT 0,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
    ON DELETE CASCADE
);

CREATE TABLE options (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  question_id BIGINT NOT NULL,
  option_text VARCHAR(500) NOT NULL,
  is_correct  BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE
);

CREATE TABLE rooms (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  room_code        VARCHAR(8) UNIQUE NOT NULL,
  quiz_id          BIGINT NOT NULL,
  host_id          BIGINT NOT NULL,
  status           ENUM('WAITING','ACTIVE','FINISHED')
                   NOT NULL DEFAULT 'WAITING',
  password         VARCHAR(100) NULL,
  max_participants INT NOT NULL DEFAULT 100,
  is_public        BOOLEAN NOT NULL DEFAULT TRUE,
  attempted_quiz_id BIGINT NULL,
  started_at       TIMESTAMP NULL,
  finished_at      TIMESTAMP NULL,
  created_at       TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
    ON DELETE CASCADE,
  FOREIGN KEY (host_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE room_participants (
  id        BIGINT AUTO_INCREMENT PRIMARY KEY,
  room_id   BIGINT NOT NULL,
  user_id   BIGINT NOT NULL,
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE KEY unique_room_user (room_id, user_id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
    ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE attempts (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id      BIGINT NOT NULL,
  room_id      BIGINT NULL,
  quiz_id      BIGINT NULL,
  score        INT NOT NULL DEFAULT 0,
  total        INT NOT NULL DEFAULT 0,
  time_taken   INT,
  is_solo      BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMP DEFAULT NOW(),
  UNIQUE KEY unique_user_room (user_id, room_id),
  FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id)
    ON DELETE CASCADE,
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
    ON DELETE SET NULL
);

CREATE TABLE answers (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id      BIGINT NOT NULL,
  question_id     BIGINT NOT NULL,
  selected_answer VARCHAR(500),
  is_correct      BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (attempt_id) REFERENCES attempts(id)
    ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE
);