package com.shashidhar.quizcraft.service;

import com.shashidhar.quizcraft.dto.*;
import com.shashidhar.quizcraft.model.Option;
import com.shashidhar.quizcraft.model.Question;
import com.shashidhar.quizcraft.model.Quiz;
import com.shashidhar.quizcraft.model.User;
import com.shashidhar.quizcraft.repository.OptionRepository;
import com.shashidhar.quizcraft.repository.QuestionRepository;
import com.shashidhar.quizcraft.repository.QuizRepository;
import com.shashidhar.quizcraft.repository.UserRepository;
import com.shashidhar.quizcraft.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

// QuizService.java
@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final OptionRepository optionRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    public QuizDto generateAndSave(GenerateQuizRequest request, String userEmail) {

        // 1. Call Gemini
        String jsonResponse = geminiService.generateQuiz(
                request.getTopic(),
                request.getDifficulty().name(),
                request.getNumQuestions()
        );

        // 2. Parse Gemini JSON
        List<Map<String, Object>> aiQuestions;
        try {
            aiQuestions = objectMapper.readValue(jsonResponse,
                    new TypeReference<List<Map<String, Object>>>() {});
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Gemini response: " + e.getMessage());
        }

        // 3. Get current user
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 4. Save Quiz
        Quiz quiz = Quiz.builder()
                .title(request.getTitle())
                .topic(request.getTopic())
                .difficulty(request.getDifficulty())
                .numQuestions(request.getNumQuestions())
                .timeLimit(request.getTimeLimit())
                .isPublic(request.isPublic())
                .createdBy(user)
                .build();
        quizRepository.save(quiz);

        // 5. Save Questions + Options
        List<QuestionDto> questionDtos = new ArrayList<>();
        for (int i = 0; i < aiQuestions.size(); i++) {
            Map<String, Object> q = aiQuestions.get(i);

            Question question = Question.builder()
                    .quiz(quiz)
                    .questionText((String) q.get("questionText"))
                    .questionType(Question.QuestionType.valueOf(
                            (String) q.get("questionType")))
                    .correctAnswer((String) q.get("correctAnswer"))
                    .explanation((String) q.get("explanation"))
                    .orderIndex(i)
                    .build();
            questionRepository.save(question);

            List<String> opts = (List<String>) q.get("options");
            List<Option> savedOptions = new ArrayList<>();
            for (String optText : opts) {
                Option option = Option.builder()
                        .question(question)
                        .optionText(optText)
                        .isCorrect(optText.equals(question.getCorrectAnswer()))
                        .build();
                optionRepository.save(option);
                savedOptions.add(option);
            }

            // Build DTO
            QuestionDto dto = new QuestionDto();
            dto.setId(question.getId());
            dto.setQuestionText(question.getQuestionText());
            dto.setQuestionType(question.getQuestionType().name());
            dto.setCorrectAnswer(question.getCorrectAnswer());
            dto.setExplanation(question.getExplanation());
            dto.setOrderIndex(question.getOrderIndex());
            dto.setOptions(opts);
            questionDtos.add(dto);
        }

        return new QuizDto(
                quiz.getId(), quiz.getTitle(), quiz.getTopic(),
                quiz.getDifficulty().name(), quiz.getNumQuestions(),
                quiz.getTimeLimit(), quiz.getIsPublic(),
                questionDtos, user.getName(), quiz.getCreatedAt()
        );
    }

    public QuizDto getQuizById(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        return mapToDto(quiz);
    }

    public List<QuizDto> getMyQuizzes(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return quizRepository.findByCreatedBy(user)
                .stream().map(this::mapToDto).toList();
    }

    public List<QuizDto> getPublicQuizzes() {
        return quizRepository.findByIsPublicTrue()
                .stream().map(this::mapToDto).toList();
    }

    private QuizDto mapToDto(Quiz quiz) {
        List<QuestionDto> questionDtos = quiz.getQuestions().stream().map(q -> {
            QuestionDto dto = new QuestionDto();
            dto.setId(q.getId());
            dto.setQuestionText(q.getQuestionText());
            dto.setQuestionType(q.getQuestionType().name());
            dto.setCorrectAnswer(q.getCorrectAnswer());
            dto.setExplanation(q.getExplanation());
            dto.setOrderIndex(q.getOrderIndex());
            dto.setOptions(q.getOptions().stream()
                    .map(Option::getOptionText).toList());
            return dto;
        }).toList();

        return new QuizDto(
                quiz.getId(), quiz.getTitle(), quiz.getTopic(),
                quiz.getDifficulty().name(), quiz.getNumQuestions(),
                quiz.getTimeLimit(), quiz.getIsPublic(),
                questionDtos, quiz.getCreatedBy().getName(), quiz.getCreatedAt()
        );
    }

    //adding the following questions
    // Generate quiz for solo attempt (private by default)
    public QuizDto generateSolo(SoloAttemptRequest request,
                                String userEmail) {
        GenerateQuizRequest req = new GenerateQuizRequest();
        req.setTitle(request.getTitle());
        req.setTopic(request.getTopic());
        req.setDifficulty(request.getDifficulty());
        req.setNumQuestions(request.getNumQuestions());
        req.setTimeLimit(request.getTimeLimit());
        req.setPublic(false); // solo quizzes are always private
        return generateAndSave(req, userEmail);
    }

    // Replace one question using Gemini
    public QuestionDto replaceQuestion(ReplaceQuestionRequest request,
                                       String userEmail) {
        Question existing = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found"));

        // Verify ownership
        if (!existing.getQuiz().getCreatedBy().getEmail().equals(userEmail))
            throw new RuntimeException("Not your quiz");

        // Generate 1 replacement question
        String json = geminiService.generateQuiz(
                request.getTopic(), request.getDifficulty(), 1);

        List<Map<String, Object>> questions;
        try {
            questions = objectMapper.readValue(json,
                    new TypeReference<>() {});
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Gemini response");
        }

        Map<String, Object> q = questions.get(0);

        // Delete old options
        optionRepository.deleteAll(
                optionRepository.findByQuestion(existing));

        // Update question
        existing.setQuestionText((String) q.get("questionText"));
        existing.setQuestionType(Question.QuestionType.valueOf(
                (String) q.get("questionType")));
        existing.setCorrectAnswer((String) q.get("correctAnswer"));
        existing.setExplanation((String) q.get("explanation"));
        questionRepository.save(existing);

        // Save new options
        List<String> opts = (List<String>) q.get("options");
        for (String opt : opts) {
            optionRepository.save(Option.builder()
                    .question(existing)
                    .optionText(opt)
                    .isCorrect(opt.equals(existing.getCorrectAnswer()))
                    .build());
        }

        QuestionDto dto = new QuestionDto();
        dto.setId(existing.getId());
        dto.setQuestionText(existing.getQuestionText());
        dto.setQuestionType(existing.getQuestionType().name());
        dto.setCorrectAnswer(existing.getCorrectAnswer());
        dto.setExplanation(existing.getExplanation());
        dto.setOptions(opts);
        return dto;
    }

    // Delete a question
    public void deleteQuestion(Long questionId, String userEmail) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        if (!q.getQuiz().getCreatedBy().getEmail().equals(userEmail))
            throw new RuntimeException("Not your quiz");
        questionRepository.delete(q);
    }
}