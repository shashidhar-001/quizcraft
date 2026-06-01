import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import useQuizSocket from "../hooks/useQuizSocket";
import toast from "react-hot-toast";

export default function LobbyPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  const { roomEvent } = useQuizSocket(room?.id, roomCode);

  useEffect(() => { fetchRoom(); }, []);

  useEffect(() => {
    if (!roomEvent) return;
    if (roomEvent.eventType === "PARTICIPANT_JOINED") {
      setParticipants(roomEvent.data);
    }
    if (roomEvent.eventType === "QUIZ_STARTED") {
      navigate(`/quiz/${roomCode}`);
    }
  }, [roomEvent]);

  const fetchRoom = async () => {
    try {
      const roomRes = await axios.get(`/api/room/${roomCode}`);
      setRoom(roomRes.data);
      const pRes = await axios.get(`/api/room/${roomCode}/participants`);
      setParticipants(pRes.data);
    } catch {
      toast.error("Room not found");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async () => {
    try {
      await axios.post(`/api/room/start/${roomCode}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not start quiz");
    }
  };

  if (loading) return (
    <div className="page" style={{ display: "flex", alignItems: "center",
      justifyContent: "center", fontSize: 18, color: "var(--text-muted)" }}>
      Loading room...
    </div>
  );

  const isHost = room?.hostName === user?.name;

  return (
    <div className="lobby-wrapper">
      <div className="lobby-box">

        {/* Quiz title */}
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          {room?.quizTitle}
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: 13,
          marginBottom: 6 }}>
          Share this code with participants
        </p>

        {/* Room code */}
        <div style={{ background: "var(--bg-card)", borderRadius:
          "var(--radius-lg)", padding: "16px 20px", marginBottom: 24,
          display: "flex", alignItems: "center",
          justifyContent: "space-between" }}>
          <span className="room-code">{roomCode}</span>
          <button className="btn btn-secondary btn-sm"
            onClick={() => {
              navigator.clipboard.writeText(roomCode);
              toast.success("Code copied!");
            }}>
            Copy
          </button>
        </div>

        {/* Participants */}
        <p style={{ fontSize: 12, textTransform: "uppercase",
          letterSpacing: "0.08em", color: "var(--text-muted)",
          marginBottom: 10 }}>
          Participants ({participants.length})
        </p>

        <div className="participants-list">
          {participants.map((p) => (
            <div key={p.userId} className="participant-item">
              <div className="avatar">{p.name[0].toUpperCase()}</div>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</span>
              {p.name === room?.hostName && (
                <span className="badge badge-indigo"
                  style={{ marginLeft: "auto" }}>
                  Host
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Start / waiting */}
        <div style={{ marginTop: 24 }}>
          {isHost ? (
            <button className="btn btn-primary btn-full btn-lg"
              onClick={startQuiz}>
              Start Quiz →
            </button>
          ) : (
            <div style={{ textAlign: "center", color: "var(--text-muted)",
              fontSize: 14, padding: "12px 0" }}>
              <span className="spinner" style={{ marginRight: 8 }} />
              Waiting for host to start...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}