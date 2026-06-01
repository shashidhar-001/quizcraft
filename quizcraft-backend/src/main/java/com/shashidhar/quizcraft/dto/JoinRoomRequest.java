package com.shashidhar.quizcraft.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

// JoinRoomRequest.java
@Data
public class JoinRoomRequest {
    @NotBlank
    private String roomCode;

    private String password;
}