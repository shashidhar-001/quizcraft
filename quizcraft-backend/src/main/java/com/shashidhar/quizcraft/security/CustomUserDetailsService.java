package com.shashidhar.quizcraft.security;

import com.shashidhar.quizcraft.model.User;
import com.shashidhar.quizcraft.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService
        implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "User not found: " + email));

        // Google users have no password —
        // use a placeholder so Spring doesn't reject them
        String password = user.getPassword();
        if (password == null || password.isBlank()) {
            password = "{noop}OAUTH2_USER";
        }

        return org.springframework.security.core.userdetails
                .User.builder()
                .username(user.getEmail())
                .password(password)
                .roles(user.getRole() != null
                        ? user.getRole().name() : "USER")
                .build();
    }
}