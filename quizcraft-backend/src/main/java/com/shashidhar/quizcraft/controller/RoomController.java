package com.shashidhar.quizcraft.controller;

import com.shashidhar.quizcraft.dto.*;
import com.shashidhar.quizcraft.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/room")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @PostMapping("/create")
    public ResponseEntity<RoomDto> create(
            @Valid @RequestBody CreateRoomRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                roomService.createRoom(request, auth.getName()));
    }

    @PostMapping("/join")
    public ResponseEntity<RoomDto> join(
            @RequestBody JoinRoomRequest request,  // remove @Valid
            Authentication auth) {
        return ResponseEntity.ok(
                roomService.joinRoom(request, auth.getName()));
    }

    @PostMapping("/start/{roomCode}")
    public ResponseEntity<RoomDto> start(
            @PathVariable String roomCode, Authentication auth) {
        return ResponseEntity.ok(
                roomService.startRoom(roomCode, auth.getName()));
    }

    @PatchMapping("/{roomCode}/password")
    public ResponseEntity<RoomDto> updatePassword(
            @PathVariable String roomCode,
            @RequestBody UpdatePasswordRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
                roomService.updatePassword(roomCode, request,
                        auth.getName()));
    }

    @DeleteMapping("/{roomCode}/participants/{userId}")
    public ResponseEntity<Void> removeParticipant(
            @PathVariable String roomCode,
            @PathVariable Long userId,
            Authentication auth) {
        roomService.removeParticipant(roomCode, userId, auth.getName());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{roomCode}")
    public ResponseEntity<RoomDto> getRoom(
            @PathVariable String roomCode) {
        return ResponseEntity.ok(roomService.getRoomByCode(roomCode));
    }

    @GetMapping("/{roomCode}/participants")
    public ResponseEntity<List<ParticipantDto>> getParticipants(
            @PathVariable String roomCode) {
        return ResponseEntity.ok(roomService.getParticipants(roomCode));
    }

    @GetMapping("/public")
    public ResponseEntity<List<RoomDto>> getPublicRooms() {
        return ResponseEntity.ok(roomService.getPublicRooms());
    }

    @GetMapping("/my-hosted")
    public ResponseEntity<List<RoomDto>> getMyHosted(
            Authentication auth) {
        return ResponseEntity.ok(
                roomService.getHostedRooms(auth.getName()));
    }


}