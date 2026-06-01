package com.shashidhar.quizcraft.dto;

import com.shashidhar.quizcraft.model.Quiz;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

// SoloAttemptRequest.java
@Data
public class SoloAttemptRequest {
    @NotBlank
    private String title;

    @NotBlank
    private String topic;

    @NotNull
    private Quiz.Difficulty difficulty;

    @Min(5) @Max(20)
    private int numQuestions;

    @Min(30)
    private int timeLimit;
}