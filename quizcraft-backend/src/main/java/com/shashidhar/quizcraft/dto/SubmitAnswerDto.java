package com.shashidhar.quizcraft.dto;

import lombok.Data;

// SubmitAnswerDto.java
@Data
public class SubmitAnswerDto {
    private Long questionId;
    private String selectedAnswer;
}