package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

// AnswerResultDto.java
@Data
@AllArgsConstructor
public class AnswerResultDto {
    private Long questionId;
    private String questionText;
    private String selectedAnswer;
    private String correctAnswer;
    private boolean isCorrect;
    private String explanation;
}