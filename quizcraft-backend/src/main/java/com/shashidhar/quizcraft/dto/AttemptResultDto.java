package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

// AttemptResultDto.java
@Data
@AllArgsConstructor
public class AttemptResultDto {
    private Long attemptId;
    private int score;
    private int total;
    private int timeTaken;
    private List<AnswerResultDto> answers;
}