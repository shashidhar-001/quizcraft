package com.shashidhar.quizcraft.service;

import com.shashidhar.quizcraft.dto.AuthResponse;
import com.shashidhar.quizcraft.dto.LoginRequest;
import com.shashidhar.quizcraft.dto.RegisterRequest;
import com.shashidhar.quizcraft.model.User;
import com.shashidhar.quizcraft.repository.UserRepository;
import com.shashidhar.quizcraft.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

// AuthService.java
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .authType(User.AuthType.local)
                .role(User.Role.USER)
                .build();

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(),user.getName());
        return new AuthResponse(token, user.getName(),
                user.getEmail(), user.getRole().name(), null);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(), request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(),user.getName());
        return new AuthResponse(token, user.getName(),
                user.getEmail(), user.getRole().name(), user.getAvatarUrl());
    }
}