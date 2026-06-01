package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

// LeaderboardEntryDto.java
@Data
@AllArgsConstructor
public class LeaderboardEntryDto {
    private int rank;
    private Long userId;
    private String name;
    private String avatarUrl;
    private int score;
    private int total;
    private int timeTaken;
}