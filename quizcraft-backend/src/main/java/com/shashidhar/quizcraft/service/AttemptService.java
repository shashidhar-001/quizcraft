package com.shashidhar.quizcraft.service;

import com.shashidhar.quizcraft.dto.*;
import com.shashidhar.quizcraft.model.*;
import com.shashidhar.quizcraft.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// AttemptService.java
@Service
@RequiredArgsConstructor
public class AttemptService {

    private final SimpMessagingTemplate messagingTemplate;
    private final RoomService roomService;

    private final RoomParticipantRepository participantRepository;

    private final AttemptRepository attemptRepository;
    private final AnswerRepository answerRepository;
    private final RoomRepository roomRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;

    public AttemptResultDto submitAttempt(
            SubmitAttemptRequest request, String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (attemptRepository.existsByUserAndRoom(user, room)) {
            throw new RuntimeException("You have already submitted this quiz");
        }

        if (room.getStatus() != Room.RoomStatus.ACTIVE) {
            throw new RuntimeException("Room is not active");
        }

        // Calculate score
        int score = 0;
        List<AnswerResultDto> answerResults = new ArrayList<>();

        // Save attempt first (need ID for answers)
        Attempt attempt = Attempt.builder()
                .user(user)
                .room(room)
                .score(0) // update after calculating
                .total(request.getAnswers().size())
                .timeTaken(request.getTimeTaken())
                .isSolo(false)
                .build();
        attemptRepository.save(attempt);

        for (SubmitAnswerDto submitted : request.getAnswers()) {
            Question question = questionRepository.findById(submitted.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            boolean isCorrect = question.getCorrectAnswer()
                    .equalsIgnoreCase(submitted.getSelectedAnswer());

            if (isCorrect) score++;

            Answer answer = Answer.builder()
                    .attempt(attempt)
                    .question(question)
                    .selectedAnswer(submitted.getSelectedAnswer())
                    .isCorrect(isCorrect)
                    .build();
            answerRepository.save(answer);

            answerResults.add(new AnswerResultDto(
                    question.getId(),
                    question.getQuestionText(),
                    submitted.getSelectedAnswer(),
                    question.getCorrectAnswer(),
                    isCorrect,
                    question.getExplanation()
            ));
        }

        // Update score
        attempt.setScore(score);
        attemptRepository.save(attempt);

        // Broadcast updated leaderboard to all subscribers in this room
        List<LeaderboardEntryDto> leaderboard = getLeaderboard(room.getId());
        messagingTemplate.convertAndSend(
                "/topic/room/" + room.getId() + "/leaderboard",
                leaderboard
        );

// If all participants have submitted, mark room as finished
        List<RoomParticipant> participants =
                participantRepository.findByRoom(room);
        int submittedCount = attemptRepository
                .findByRoomOrderByScoreDescTimeTakenAsc(room).size();

        if (submittedCount >= participants.size()) {
            room.setStatus(Room.RoomStatus.FINISHED);
            room.setFinishedAt(LocalDateTime.now());
            roomRepository.save(room);

            messagingTemplate.convertAndSend(
                    "/topic/room/" + room.getId() + "/events",
                    new RoomEventDto("QUIZ_FINISHED",
                            "All participants have submitted!", leaderboard)
            );
        }

        return new AttemptResultDto(
                attempt.getId(), score,
                request.getAnswers().size(),
                request.getTimeTaken(),
                answerResults
        );
    }

    public AttemptResultDto getResult(Long attemptId, String userEmail) {
        Attempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new RuntimeException("Attempt not found"));

        if (!attempt.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        List<AnswerResultDto> answerResults = answerRepository
                .findByAttempt(attempt).stream()
                .map(a -> new AnswerResultDto(
                        a.getQuestion().getId(),
                        a.getQuestion().getQuestionText(),
                        a.getSelectedAnswer(),
                        a.getQuestion().getCorrectAnswer(),
                        a.getIsCorrect(),
                        a.getQuestion().getExplanation()
                )).toList();

        return new AttemptResultDto(
                attempt.getId(), attempt.getScore(),
                attempt.getTotal(), attempt.getTimeTaken(),
                answerResults
        );
    }

    public List<LeaderboardEntryDto> getLeaderboard(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        List<Attempt> attempts = attemptRepository
                .findByRoomOrderByScoreDescTimeTakenAsc(room);

        List<LeaderboardEntryDto> leaderboard = new ArrayList<>();
        for (int i = 0; i < attempts.size(); i++) {
            Attempt a = attempts.get(i);
            leaderboard.add(new LeaderboardEntryDto(
                    i + 1,
                    a.getUser().getId(),
                    a.getUser().getName(),
                    a.getUser().getAvatarUrl(),
                    a.getScore(),
                    a.getTotal(),
                    a.getTimeTaken()
            ));
        }
        return leaderboard;
    }

    //adding this method
    public AttemptResultDto submitSoloAttempt(
            SubmitAttemptRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Get quiz from first question
        Question firstQ = questionRepository
                .findById(request.getAnswers().get(0).getQuestionId())
                .orElse(null);
        Quiz quiz = firstQ != null ? firstQ.getQuiz() : null;

        // For solo attempts, quizId is passed instead of roomId
        // We save attempt with room = null and isSolo = true
        Attempt attempt = Attempt.builder()
                .user(user)
                .room(null)
                .quiz(quiz)          // ← add
                .score(0)
                .total(request.getAnswers().size())
                .timeTaken(request.getTimeTaken())
                .isSolo(true)
                .build();
        attemptRepository.save(attempt);

        int score = 0;
        List<AnswerResultDto> results = new ArrayList<>();

        for (SubmitAnswerDto submitted : request.getAnswers()) {
            Question question = questionRepository
                    .findById(submitted.getQuestionId())
                    .orElseThrow(() -> new RuntimeException(
                            "Question not found"));

            boolean isCorrect = question.getCorrectAnswer()
                    .equalsIgnoreCase(submitted.getSelectedAnswer());
            if (isCorrect) score++;

            answerRepository.save(Answer.builder()
                    .attempt(attempt)
                    .question(question)
                    .selectedAnswer(submitted.getSelectedAnswer())
                    .isCorrect(isCorrect)
                    .build());

            results.add(new AnswerResultDto(
                    question.getId(), question.getQuestionText(),
                    submitted.getSelectedAnswer(),
                    question.getCorrectAnswer(),
                    isCorrect, question.getExplanation()));
        }

        attempt.setScore(score);
        attemptRepository.save(attempt);

        return new AttemptResultDto(
                attempt.getId(), score,
                request.getAnswers().size(),
                request.getTimeTaken(), results);
    }
}