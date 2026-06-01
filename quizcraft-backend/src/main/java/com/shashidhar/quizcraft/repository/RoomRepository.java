package com.shashidhar.quizcraft.repository;

import com.shashidhar.quizcraft.model.Room;
import com.shashidhar.quizcraft.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
        
@Repository
public interface    RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomCode(String roomCode);
    List<Room> findByHost(User host);
    List<Room> findByIsPublicTrueAndStatus(Room.RoomStatus status);
}