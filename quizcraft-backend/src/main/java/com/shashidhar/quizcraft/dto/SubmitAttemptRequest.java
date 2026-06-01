package com.shashidhar.quizcraft.dto;

import com.shashidhar.quizcraft.dto.SubmitAnswerDto;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

// SubmitAttemptRequest.java
@Data
public class SubmitAttemptRequest {
    //@NotNull
    private Long roomId;

    @NotNull
    private List<SubmitAnswerDto> answers;

    @NotNull
    private Integer timeTaken; // seconds
}