package com.shashidhar.quizcraft.dto;

import lombok.Data;

// UpdatePasswordRequest.java
@Data
public class UpdatePasswordRequest {
    private String password; // null or empty = remove password
}