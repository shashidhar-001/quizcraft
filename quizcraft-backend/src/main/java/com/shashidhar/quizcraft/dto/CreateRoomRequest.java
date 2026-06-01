package com.shashidhar.quizcraft.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateRoomRequest {
    @NotNull(message = "Quiz ID is required")
    private Long quizId;

    private String password;

    @Min(2) @Max(500)
    private int maxParticipants = 100;

    @NotNull
    private Boolean isPublic = true;
}