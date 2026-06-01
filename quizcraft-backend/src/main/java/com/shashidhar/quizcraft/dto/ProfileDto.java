package com.shashidhar.quizcraft.dto;

import com.shashidhar.quizcraft.dto.RoomDto;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

// ProfileDto.java
@Data
@AllArgsConstructor
public class ProfileDto {
    private Long id;
    private String name;
    private String email;
    private String avatarUrl;
    private String authType;
    private LocalDateTime createdAt;

    // Stats
    private int totalAttempts;
    private int totalHosted;
    private double averageScore;
    private int bestScore;

    // History
    private List<AttemptHistoryDto> attemptHistory;
    private List<RoomDto> hostedQuizzes;
}