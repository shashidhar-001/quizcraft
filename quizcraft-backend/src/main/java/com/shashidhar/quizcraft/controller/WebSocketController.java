package com.shashidhar.quizcraft.controller;

import com.shashidhar.quizcraft.dto.ParticipantDto;
import com.shashidhar.quizcraft.dto.RoomEventDto;
import com.shashidhar.quizcraft.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.List;

// WebSocketController.java
@Controller
@RequiredArgsConstructor
public class WebSocketController {

    private final RoomService roomService;
    private final SimpMessagingTemplate messagingTemplate;

    // Client sends this to get current participants list
    @MessageMapping("/room/{roomCode}/participants")
    public void getParticipants(@DestinationVariable String roomCode) {
        List<ParticipantDto> participants =
                roomService.getParticipants(roomCode);
        messagingTemplate.convertAndSend(
                "/topic/room/" + roomCode + "/events",
                new RoomEventDto("PARTICIPANTS_LIST",
                        "Current participants", participants)
        );
    }
}