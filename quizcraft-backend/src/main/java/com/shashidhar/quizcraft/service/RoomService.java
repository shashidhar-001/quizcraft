package com.shashidhar.quizcraft.service;

import com.shashidhar.quizcraft.dto.*;
import com.shashidhar.quizcraft.model.Quiz;
import com.shashidhar.quizcraft.model.Room;
import com.shashidhar.quizcraft.model.RoomParticipant;
import com.shashidhar.quizcraft.model.User;
import com.shashidhar.quizcraft.repository.QuizRepository;
import com.shashidhar.quizcraft.repository.RoomParticipantRepository;
import com.shashidhar.quizcraft.repository.RoomRepository;
import com.shashidhar.quizcraft.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomParticipantRepository participantRepository;
    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private String generateRoomCode() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        Random random = new Random();
        String code;
        do {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 6; i++)
                sb.append(chars.charAt(random.nextInt(chars.length())));
            code = sb.toString();
        } while (roomRepository.findByRoomCode(code).isPresent());
        return code;
    }

    public RoomDto createRoom(CreateRoomRequest request, String userEmail) {
        User host = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Quiz quiz = quizRepository.findById(request.getQuizId())
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        if (!quiz.getCreatedBy().getEmail().equals(userEmail))
            throw new RuntimeException(
                    "You can only host quizzes you created");

        String password = null;
        if (request.getPassword() != null
                && !request.getPassword().isBlank()
                && !request.getPassword().trim().isEmpty()) {
            password = request.getPassword().trim();
        }

        // Explicitly read isPublic — default true if null
        boolean isPublic = request.getIsPublic() == null
                || request.getIsPublic();

        Room room = Room.builder()
                .roomCode(generateRoomCode())
                .quiz(quiz)
                .host(host)
                .status(Room.RoomStatus.WAITING)
                .password(password)
                .maxParticipants(request.getMaxParticipants() > 0
                        ? request.getMaxParticipants() : 100)
                .isPublic(isPublic)
                .build();

        roomRepository.save(room);


        return mapToDto(room);
    }

    public RoomDto joinRoom(JoinRoomRequest request, String userEmail) {
        Room room = roomRepository.findByRoomCode(
                        request.getRoomCode().toUpperCase())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (room.getStatus() == Room.RoomStatus.FINISHED)
            throw new RuntimeException("This room has already finished");

        if (room.getStatus() == Room.RoomStatus.ACTIVE)
            throw new RuntimeException("Quiz already in progress");

        // Check password
        // Check password only if room has one
        if (room.getPassword() != null && !room.getPassword().isBlank()) {
            if (request.getPassword() == null ||
                    !room.getPassword().equals(request.getPassword().trim())) {
                throw new RuntimeException("Incorrect password");
            }
        }

        // Check max participants
        int current = participantRepository.findByRoom(room).size();
        if (current >= room.getMaxParticipants())
            throw new RuntimeException("Room is full");

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!participantRepository.existsByRoomAndUser(room, user)) {
            participantRepository.save(
                    RoomParticipant.builder().room(room).user(user).build());
        }

        // Broadcast join event
        List<ParticipantDto> participants = getParticipants(
                room.getRoomCode());
        messagingTemplate.convertAndSend(
                "/topic/room/" + room.getRoomCode() + "/events",
                new RoomEventDto("PARTICIPANT_JOINED",
                        user.getName() + " joined!", participants));

        return mapToDto(room);
    }

    public RoomDto startRoom(String roomCode, String userEmail) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (!room.getHost().getEmail().equals(userEmail))
            throw new RuntimeException("Only the host can start");

        if (room.getStatus() != Room.RoomStatus.WAITING)
            throw new RuntimeException(
                    "Room already started or finished");

        room.setStatus(Room.RoomStatus.ACTIVE);
        room.setStartedAt(LocalDateTime.now());
        roomRepository.save(room);

        messagingTemplate.convertAndSend(
                "/topic/room/" + roomCode + "/events",
                new RoomEventDto("QUIZ_STARTED",
                        "Quiz is starting!", null));

        return mapToDto(room);
    }

    public RoomDto updatePassword(String roomCode,
                                  UpdatePasswordRequest request, String userEmail) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (!room.getHost().getEmail().equals(userEmail))
            throw new RuntimeException("Only the host can update password");

        String pwd = (request.getPassword() != null &&
                !request.getPassword().isBlank())
                ? request.getPassword().trim() : null;

        room.setPassword(pwd);
        roomRepository.save(room);
        return mapToDto(room);
    }

    public void removeParticipant(String roomCode,
                                  Long userId, String hostEmail) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (!room.getHost().getEmail().equals(hostEmail))
            throw new RuntimeException("Only host can remove participants");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        participantRepository.findByRoom(room).stream()
                .filter(p -> p.getUser().getId().equals(userId))
                .findFirst()
                .ifPresent(participantRepository::delete);

        messagingTemplate.convertAndSend(
                "/topic/room/" + roomCode + "/events",
                new RoomEventDto("PARTICIPANT_REMOVED",
                        user.getName() + " was removed",
                        Map.of("removedName", user.getName())));
    }

    public List<ParticipantDto> getParticipants(String roomCode) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        return participantRepository.findByRoom(room).stream()
                .map(p -> new ParticipantDto(
                        p.getUser().getId(), p.getUser().getName(),
                        p.getUser().getAvatarUrl(), p.getJoinedAt()))
                .toList();
    }

    public RoomDto getRoomByCode(String roomCode) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        return mapToDto(room);
    }

    public List<RoomDto> getHostedRooms(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return roomRepository.findByHost(user).stream()
                .map(this::mapToDto).toList();
    }

    public List<RoomDto> getPublicRooms() {
        return roomRepository.findByIsPublicTrueAndStatus(
                        Room.RoomStatus.WAITING)
                .stream().map(this::mapToDto).toList();
    }

    private RoomDto mapToDto(Room room) {
        int count = participantRepository.findByRoom(room).size();
        return new RoomDto(
                room.getId(), room.getRoomCode(),
                room.getQuiz().getId(), room.getQuiz().getTitle(),
                room.getHost().getName(), room.getStatus().name(),
                count, room.getMaxParticipants(),
                room.getIsPublic() != null && room.getIsPublic(),
                room.getPassword() != null && !room.getPassword().isBlank(), // fix
                room.getCreatedAt()
        );
    }
}