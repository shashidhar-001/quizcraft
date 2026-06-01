package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

// ParticipantDto.java
@Data
@AllArgsConstructor
public class ParticipantDto {
    private Long userId;
    private String name;
    private String avatarUrl;
    private LocalDateTime joinedAt;
}