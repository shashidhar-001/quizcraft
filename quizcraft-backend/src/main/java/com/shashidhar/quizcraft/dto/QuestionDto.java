package com.shashidhar.quizcraft.dto;

import lombok.Data;

import java.util.List;

// QuestionDto.java
@Data
public class QuestionDto {
    private Long id;
    private String questionText;
    private String questionType;
    private List<String> options;
    private String correctAnswer;
    private String explanation;
    private int orderIndex;
}