import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "../api/axiosInstance";
import toast from "react-hot-toast";

export default function JoinPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [roomCode, setRoomCode] = useState(
    searchParams.get("code") || "");
  const [password, setPassword] = useState("");
  const [room, setRoom] = useState(null);
  const [checking, setChecking] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (roomCode.length === 6) checkRoom();
  }, []);

  const checkRoom = async () => {
    if (roomCode.length !== 6) {
      toast.error("Room code must be 6 characters"); return;
    }
    setChecking(true);
    try {
      const res = await axios.get(`/api/room/${roomCode.toUpperCase()}`);
      setRoom(res.data);
    } catch {
      toast.error("Room not found");
      setRoom(null);
    } finally {
      setChecking(false);
    }
  };

  const handleJoin = async () => {
    setJoining(true);
    try {
      await axios.post("/api/room/join", {
        roomCode: roomCode.toUpperCase(),
        // Only send password if room requires it
        password: room?.hasPassword ? password : null,
      });
      navigate(`/quiz/${roomCode.toUpperCase()}`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to join room");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="join-wrapper">
      <div className="join-box">
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div className="navbar-logo" style={{
            fontSize: 32,
            justifyContent: "center", display: "flex",
            marginBottom: 8
          }}>
            Quiz<span style={{ color: "var(--indigo)" }}>Craft</span>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Enter a room code to join a live quiz
          </p>
        </div>

        <div className="card"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          <div className="form-group">
            <label className="label">Room Code</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input className="input join-input" style={{ flex: 1 }}
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  setRoom(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && checkRoom()}
                placeholder="XXXXXX" maxLength={6} />
              <button className="btn btn-secondary"
                onClick={checkRoom} disabled={checking}>
                {checking
                  ? <span className="spinner" /> : "Check"}
              </button>
            </div>
          </div>

          {/* Room info */}
          {room && (
            <div style={{
              background: "rgba(99,102,241,0.08)",
              border: "1px solid rgba(99,102,241,0.2)",
              borderRadius: "var(--radius)", padding: 14
            }}>
              <p style={{
                fontWeight: 600, fontSize: 15,
                marginBottom: 6
              }}>{room.quizTitle}</p>
              <div style={{
                display: "flex", gap: 16, fontSize: 13,
                color: "var(--text-secondary)", flexWrap: "wrap"
              }}>
                <span>👤 Host: {room.hostName}</span>
                <span>👥 {room.participantCount}/{room.maxParticipants}</span>
                <span>{room.isPublic ? "🌐 Public" : "🔒 Private"}</span>
                {room.hasPassword && <span>🔑 Password required</span>}
              </div>
            </div>
          )}

          {/* Password field — only show if room has password */}
          {room?.hasPassword && (
            <div className="form-group">
              <label className="label">Password</label>
              <input className="input" type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                placeholder="Enter room password" />
            </div>
          )}

          <button className="btn btn-primary btn-full btn-lg"
            onClick={handleJoin}
            disabled={!room || joining}>
            {joining
              ? <><span className="spinner" /> Joining...</>
              : room ? "Join Room →" : "Check code first"}
          </button>

          <button className="btn btn-ghost btn-full"
            onClick={() => navigate("/")}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}