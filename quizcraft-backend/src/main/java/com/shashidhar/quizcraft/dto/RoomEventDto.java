package com.shashidhar.quizcraft.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

// RoomEventDto.java
@Data
@AllArgsConstructor
public class RoomEventDto {
    private String eventType; // PARTICIPANT_JOINED, QUIZ_STARTED, QUIZ_FINISHED
    private String message;
    private Object data;
}