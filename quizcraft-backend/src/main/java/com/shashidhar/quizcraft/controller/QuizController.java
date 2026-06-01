package com.shashidhar.quizcraft.controller;

import com.shashidhar.quizcraft.dto.*;
import com.shashidhar.quizcraft.service.QuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// QuizController.java
@RestController
@RequestMapping("/api/quiz")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    // Generate + save quiz using AI (authenticated users only)
    @PostMapping("/generate")
    public ResponseEntity<QuizDto> generate(
            @Valid @RequestBody GenerateQuizRequest request,
            Authentication authentication) {
        QuizDto quiz = quizService.generateAndSave(
                request, authentication.getName());
        return ResponseEntity.ok(quiz);
    }

    // Get quiz by ID (used when entering a room)
    @GetMapping("/{id}")
    public ResponseEntity<QuizDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getQuizById(id));
    }

    // Get quizzes created by current user
    @GetMapping("/my")
    public ResponseEntity<List<QuizDto>> getMyQuizzes(
            Authentication authentication) {
        return ResponseEntity.ok(
                quizService.getMyQuizzes(authentication.getName()));
    }

    // Public quizzes (guests can see these)
    @GetMapping("/public")
    public ResponseEntity<List<QuizDto>> getPublicQuizzes() {
        return ResponseEntity.ok(quizService.getPublicQuizzes());
    }

    @PostMapping("/solo")
    public ResponseEntity<QuizDto> generateSolo(
            @Valid @RequestBody SoloAttemptRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                quizService.generateSolo(request, auth.getName()));
    }

    @PostMapping("/replace-question")
    public ResponseEntity<QuestionDto> replaceQuestion(
            @RequestBody ReplaceQuestionRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                quizService.replaceQuestion(request, auth.getName()));
    }

    @DeleteMapping("/question/{questionId}")
    public ResponseEntity<Void> deleteQuestion(
            @PathVariable Long questionId, Authentication auth) {
        quizService.deleteQuestion(questionId, auth.getName());
        return ResponseEntity.ok().build();
    }
}