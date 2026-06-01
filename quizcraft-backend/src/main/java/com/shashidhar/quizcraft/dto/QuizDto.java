package com.shashidhar.quizcraft.dto;

import com.shashidhar.quizcraft.dto.QuestionDto;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

// QuizDto.java
@Data
@AllArgsConstructor
public class QuizDto {
    private Long id;
    private String title;
    private String topic;
    private String difficulty;
    private int numQuestions;
    private int timeLimit;
    private boolean isPublic;
    private List<QuestionDto> questions;
    private String createdBy;
    private LocalDateTime createdAt;
}