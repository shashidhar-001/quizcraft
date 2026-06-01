package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Room;
import com.shashidhar.quizcraft.model.RoomParticipant;
import com.shashidhar.quizcraft.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// RoomParticipantRepository.java
@Repository
public interface RoomParticipantRepository extends JpaRepository<RoomParticipant, Long> {
    List<RoomParticipant> findByRoom(Room room);
    boolean existsByRoomAndUser(Room room, User user);
}