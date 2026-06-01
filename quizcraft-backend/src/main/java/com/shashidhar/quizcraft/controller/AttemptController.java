package com.shashidhar.quizcraft.controller;

import com.shashidhar.quizcraft.dto.AttemptResultDto;
import com.shashidhar.quizcraft.dto.LeaderboardEntryDto;
import com.shashidhar.quizcraft.dto.SubmitAttemptRequest;
import com.shashidhar.quizcraft.service.AttemptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// AttemptController.java
@RestController
@RequestMapping("/api/attempt")
@RequiredArgsConstructor
public class AttemptController {

    private final AttemptService attemptService;

    @PostMapping("/submit")
    public ResponseEntity<AttemptResultDto> submit(
            @Valid @RequestBody SubmitAttemptRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                attemptService.submitAttempt(request, auth.getName()));
    }

    @GetMapping("/{attemptId}/result")
    public ResponseEntity<AttemptResultDto> getResult(
            @PathVariable Long attemptId,
            Authentication auth) {
        return ResponseEntity.ok(
                attemptService.getResult(attemptId, auth.getName()));
    }

    @GetMapping("/leaderboard/{roomId}")
    public ResponseEntity<List<LeaderboardEntryDto>> getLeaderboard(
            @PathVariable Long roomId) {
        return ResponseEntity.ok(attemptService.getLeaderboard(roomId));
    }

    //adding a method
    @PostMapping("/submit-solo")
    public ResponseEntity<AttemptResultDto> submitSolo(
            @Valid @RequestBody SubmitAttemptRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                attemptService.submitSoloAttempt(request, auth.getName()));
    }
}