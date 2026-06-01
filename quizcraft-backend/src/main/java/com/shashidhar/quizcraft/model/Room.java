package com.shashidhar.quizcraft.model;

import com.shashidhar.quizcraft.model.Quiz;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "rooms")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "room_code", unique = true, nullable = false)
    private String roomCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "host_id", nullable = false)
    private User host;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoomStatus status = RoomStatus.WAITING;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "finished_at")
    private LocalDateTime finishedAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();


    public enum RoomStatus { WAITING, ACTIVE, FINISHED }

    //adding new fields
    @Column(nullable = true)
    private String password;

    @Column(name = "max_participants", nullable = false)
    private Integer maxParticipants = 100;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = true;

    @Column(name = "attempted_quiz_id")
    private Long attemptedQuizId;
}