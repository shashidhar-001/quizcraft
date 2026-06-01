package com.shashidhar.quizcraft.dto;

import com.shashidhar.quizcraft.model.Quiz;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

// GenerateQuizRequest.java
@Data
public class GenerateQuizRequest {
    @NotBlank(message = "Topic is required")
    private String topic;

    @NotBlank(message = "Title is required")
    private String title;

    @NotNull
    private Quiz.Difficulty difficulty;

    @Min(5) @Max(20)
    private int numQuestions;

    @Min(30)
    private int timeLimit; // in seconds

    private boolean isPublic = true;
}