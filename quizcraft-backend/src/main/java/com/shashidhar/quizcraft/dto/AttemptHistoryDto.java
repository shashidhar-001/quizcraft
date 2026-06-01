package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

// AttemptHistoryDto.java
@Data
@AllArgsConstructor
public class AttemptHistoryDto {
    private Long attemptId;
    private String quizTitle;
    private String topic;
    private int score;
    private int total;
    private int timeTaken;
    private boolean isSolo;
    private LocalDateTime submittedAt;
}