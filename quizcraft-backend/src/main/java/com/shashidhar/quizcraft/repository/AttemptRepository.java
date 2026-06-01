package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Attempt;
import com.shashidhar.quizcraft.model.Room;
import com.shashidhar.quizcraft.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

// AttemptRepository.java
@Repository
public interface AttemptRepository extends JpaRepository<Attempt, Long> {
    Optional<Attempt> findByUserAndRoom(User user, Room room);
    List<Attempt> findByRoomOrderByScoreDescTimeTakenAsc(Room room);
    boolean existsByUserAndRoom(User user, Room room);
    List<Attempt> findByUser(User user);
}