// useQuizSocket.js
import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const SOCKET_URL = "http://localhost:8080/ws";

export default function useQuizSocket(roomId, roomCode) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [roomEvent, setRoomEvent] = useState(null);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!roomId || !roomCode) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(SOCKET_URL),

      onConnect: () => {
        setConnected(true);

        // Subscribe to leaderboard updates
        client.subscribe(
          `/topic/room/${roomId}/leaderboard`,
          (message) => {
            const data = JSON.parse(message.body);
            setLeaderboard(data);
          }
        );

        // Subscribe to room events (joined, started, finished)
        client.subscribe(
          `/topic/room/${roomCode}/events`,
          (message) => {
            const data = JSON.parse(message.body);
            setRoomEvent(data);
          }
        );
      },

      onDisconnect: () => setConnected(false),

      onStompError: (frame) => {
        console.error("STOMP error:", frame);
      },

      reconnectDelay: 5000,
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [roomId, roomCode]);

  return { leaderboard, roomEvent, connected };
}