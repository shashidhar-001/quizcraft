package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class RoomDto {
    private Long id;
    private String roomCode;
    private Long quizId;
    private String quizTitle;
    private String hostName;
    private String status;
    private int participantCount;
    private int maxParticipants;
    private boolean isPublic;
    private boolean hasPassword;
    private LocalDateTime createdAt;
}