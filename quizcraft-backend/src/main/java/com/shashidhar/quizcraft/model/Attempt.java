package com.shashidhar.quizcraft.model;

import com.shashidhar.quizcraft.model.Room;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "attempts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // keeping nullable as true so that it can be true for solo
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = true)  // was false
    private Room room;

    //adding the solo flag
    @Column(name = "is_solo", nullable = false)
    private Boolean isSolo = false;

    @Column(nullable = false)
    private Integer score = 0;

    @Column(nullable = false)
    private Integer total = 0;

    @Column(name = "time_taken")
    private Integer timeTaken;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = true)
    private Quiz quiz;
}