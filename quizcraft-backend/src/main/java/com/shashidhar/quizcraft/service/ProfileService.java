package com.shashidhar.quizcraft.service;

import com.shashidhar.quizcraft.dto.AttemptHistoryDto;
import com.shashidhar.quizcraft.dto.ProfileDto;
import com.shashidhar.quizcraft.dto.RoomDto;
import com.shashidhar.quizcraft.dto.UpdateProfileRequest;
import com.shashidhar.quizcraft.model.Attempt;
import com.shashidhar.quizcraft.model.Room;
import com.shashidhar.quizcraft.model.User;
import com.shashidhar.quizcraft.repository.AttemptRepository;
import com.shashidhar.quizcraft.repository.RoomRepository;
import com.shashidhar.quizcraft.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final AttemptRepository attemptRepository;
    private final RoomRepository roomRepository;

    public ProfileDto getProfile(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Attempt> attempts = attemptRepository.findByUser(user);

        int totalAttempts = attempts.size();

        double avgScore = attempts.isEmpty() ? 0 :
                attempts.stream()
                        .filter(a -> a.getTotal() != null && a.getTotal() > 0)
                        .mapToDouble(a ->
                                (double) a.getScore() / a.getTotal() * 100)
                        .average().orElse(0);

        int bestScore = attempts.isEmpty() ? 0 :
                attempts.stream()
                        .filter(a -> a.getTotal() != null && a.getTotal() > 0)
                        .mapToInt(a -> (int) Math.round(
                                (double) a.getScore() / a.getTotal() * 100))
                        .max().orElse(0);

        List<AttemptHistoryDto> history = attempts.stream()
                .sorted(Comparator.comparing(
                        Attempt::getSubmittedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(a -> {
                    String quizTitle = "Solo Quiz";
                    String topic = "";
                    boolean isSolo = Boolean.TRUE.equals(a.getIsSolo());

                    try {
                        if (a.getQuiz() != null) {
                            // Solo attempt with direct quiz ref
                            quizTitle = a.getQuiz().getTitle();
                            topic = a.getQuiz().getTopic();
                        } else if (a.getRoom() != null
                                && a.getRoom().getQuiz() != null) {
                            quizTitle = a.getRoom().getQuiz().getTitle();
                            topic = a.getRoom().getQuiz().getTopic();
                        }
                    } catch (Exception ignored) {}

                    return new AttemptHistoryDto(
                            a.getId(), quizTitle, topic,
                            a.getScore() != null ? a.getScore() : 0,
                            a.getTotal() != null ? a.getTotal() : 0,
                            a.getTimeTaken() != null ? a.getTimeTaken() : 0,
                            isSolo, a.getSubmittedAt()
                    );
                }).toList();

        List<Room> hosted = roomRepository.findByHost(user);
        int totalHosted = hosted.size();

        List<RoomDto> hostedDtos = hosted.stream()
                .sorted(Comparator.comparing(
                        Room::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(r -> new RoomDto(
                        r.getId(), r.getRoomCode(),
                        r.getQuiz() != null ? r.getQuiz().getId() : null,
                        r.getQuiz() != null ? r.getQuiz().getTitle() : "—",
                        r.getHost().getName(),
                        r.getStatus().name(),
                        0,
                        r.getMaxParticipants() != null ? r.getMaxParticipants() : 100,
                        Boolean.TRUE.equals(r.getIsPublic()),
                        r.getPassword() != null,
                        r.getCreatedAt()
                )).toList();

        return new ProfileDto(
                user.getId(), user.getName(), user.getEmail(),
                user.getAvatarUrl(),
                user.getAuthType() != null
                        ? user.getAuthType().name() : "local",
                user.getCreatedAt(),
                totalAttempts, totalHosted,
                Math.round(avgScore * 10.0) / 10.0,
                bestScore, history, hostedDtos
        );
    }
    public ProfileDto updateProfile(String userEmail,
                                    UpdateProfileRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        user.setName(request.getName().trim());
        userRepository.save(user);

        // Update store — return updated profile
        return getProfile(userEmail);
    }
}