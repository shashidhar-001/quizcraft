package com.shashidhar.quizcraft.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

// ReplaceQuestionRequest.java
@Data
public class ReplaceQuestionRequest {
    @NotNull
    private Long questionId;

    @NotBlank
    private String topic;

    @NotBlank
    private String difficulty;
}