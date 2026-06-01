package com.shashidhar.quizcraft.controller;

import com.shashidhar.quizcraft.dto.ProfileDto;
import com.shashidhar.quizcraft.dto.UpdateProfileRequest;
import com.shashidhar.quizcraft.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    @Autowired
    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<ProfileDto> getProfile(Authentication auth) {
        try {
            return ResponseEntity.ok(
                    profileService.getProfile(auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PutMapping
    public ResponseEntity<ProfileDto> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                profileService.updateProfile(
                        auth.getName(), request));
    }
}