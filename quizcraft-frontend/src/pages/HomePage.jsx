import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import axios from "../api/axiosInstance";
import toast from "react-hot-toast";

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [joinCode, setJoinCode] = useState("");
  const [publicRooms, setPublicRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [myActiveRooms, setMyActiveRooms] = useState([]);


  useEffect(() => {
    fetchPublicRooms();
    fetchMyRooms();
    const interval = setInterval(() => {
      fetchPublicRooms();
      fetchMyRooms();
    }, 30000);
    return () => clearInterval(interval);
  }, []);


  const fetchMyRooms = async () => {
    try {
      const res = await axios.get("/api/room/my-hosted");
      // Only show WAITING rooms (not started yet)
      const active = res.data.filter(
        (r) => r.status === "WAITING");
      setMyActiveRooms(active);
    } catch {
      // silently fail
    }
  };

  const fetchPublicRooms = async () => {
    try {
      const res = await axios.get("/api/room/public");
      // Filter out rooms hosted by current user
      const others = res.data.filter(
        (r) => r.hostName !== user?.name);
      setPublicRooms(others);
    } catch {
      // Silently fail — not critical
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleJoin = () => {
    if (!joinCode.trim()) {
      toast.error("Enter a room code");
      return;
    }
    navigate(`/join?code=${joinCode.toUpperCase()}`);
  };

  const handleJoinRoom = (room) => {
    if (room.hasPassword) {
      navigate(`/join?code=${room.roomCode}`);
    } else {
      joinDirectly(room.roomCode);
    }
  };

  const joinDirectly = async (roomCode) => {
    try {
      await axios.post("/api/room/join", {
        roomCode,
        password: null,
      });
      navigate(`/quiz/${roomCode}`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to join room");
    }
  };

  const diffColor = {
    EASY: "badge-easy",
    MEDIUM: "badge-medium",
    HARD: "badge-hard",
  };

  return (
    <div className="home-wrapper">

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-logo">
          Quiz<span>Craft</span>
        </div>
        <div className="navbar-actions">
          <span style={{
            fontSize: 14,
            color: "var(--text-secondary)"
          }}>
            Hey,{" "}
            <strong style={{ color: "var(--text-primary)" }}>
              {user?.name}
            </strong>
          </span>
          <button className="btn btn-ghost btn-sm"
            onClick={() => navigate("/profile")}>
            Profile
          </button>
          <button className="btn btn-ghost btn-sm"
            onClick={() => { logout(); navigate("/login"); }}>
            Logout
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="home-hero">
        <h1>
          Learn Smarter with<br />
          <span>AI-Powered Quizzes</span>
        </h1>
        <p>
          Generate quizzes instantly on any topic, challenge
          friends in live rooms, and get AI explanations for
          every answer.
        </p>
      </div>

      {/* Two main cards */}
      <div className="home-cards">
        <div className="home-card"
          onClick={() => navigate("/attempt")}>
          <div className="home-card-icon">🧠</div>
          <div className="home-card-title">Attempt a Quiz</div>
          <div className="home-card-desc">
            Generate a personalized quiz on any topic you choose.
            Pick difficulty, set a timer, and test your knowledge
            solo. Get detailed AI explanations after you finish.
          </div>
          <button className="btn btn-primary home-card-btn"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/attempt");
            }}>
            Start Attempting →
          </button>
        </div>

        <div className="home-card"
          onClick={() => navigate("/host")}>
          <div className="home-card-icon">🏆</div>
          <div className="home-card-title">Host a Quiz</div>
          <div className="home-card-desc">
            Create a live quiz room, invite friends with a room
            code, and compete on a real-time leaderboard. Set
            passwords, control visibility, and manage participants.
          </div>
          <button className="btn btn-primary home-card-btn"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/host");
            }}>
            Host a Room →
          </button>
        </div>
      </div>

      {/* Join by code */}
      <div className="home-divider">
        <p>Already have a room code? Join directly</p>
        <div className="home-join-row">
          <input
            className="input join-input"
            value={joinCode}
            onChange={(e) =>
              setJoinCode(e.target.value.toUpperCase())}
            onKeyDown={(e) =>
              e.key === "Enter" && handleJoin()}
            placeholder="ENTER CODE"
            maxLength={6}
          />
          <button className="btn btn-primary"
            onClick={handleJoin}>
            Join
          </button>
        </div>
      </div>

      {/* My active rooms — only show if host has waiting rooms */}
      {myActiveRooms.length > 0 && (
        <div style={{
          maxWidth: 900, margin: "0 auto",
          padding: "0 24px 32px"
        }}>
          <p style={{
            fontSize: 16, fontWeight: 700,
            marginBottom: 12
          }}>
            ⏳ Your Pending Rooms
          </p>
          <div style={{
            display: "flex",
            flexDirection: "column", gap: 10
          }}>
            {myActiveRooms.map((room) => (
              <div key={room.id}
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid rgba(99,102,241,0.3)",
                  borderRadius: "var(--radius-lg)",
                  padding: "14px 18px",
                  display: "flex", alignItems: "center",
                  justifyContent: "space-between", gap: 12
                }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>
                    {room.quizTitle}
                  </p>
                  <p style={{
                    fontSize: 12,
                    color: "var(--text-muted)", marginTop: 2
                  }}>
                    Code:{" "}
                    <span style={{
                      fontFamily: "monospace",
                      fontWeight: 700, color: "var(--indigo)",
                      letterSpacing: 2
                    }}>
                      {room.roomCode}
                    </span>
                    {" · "}{room.participantCount} joined
                    {" · "}{room.isPublic ? "Public" : "Private"}
                    {room.hasPassword ? " · 🔑" : ""}
                  </p>
                </div>
                <button className="btn btn-primary btn-sm"
                  onClick={() =>
                    navigate(`/host-lobby/${room.roomCode}`)}>
                  Go to Lobby →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Public rooms */}
      <div className="public-rooms-section">
        <div className="public-rooms-header">
          <div>
            <p className="public-rooms-title">🔴 Live Public Rooms</p>
            <p className="public-rooms-subtitle">
              Open quiz rooms you can join right now
            </p>
          </div>
          <button className="btn btn-secondary btn-sm"
            onClick={fetchPublicRooms}>
            ↻ Refresh
          </button>
        </div>

        {loadingRooms ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <span className="spinner" />
          </div>
        ) : publicRooms.length === 0 ? (
          <div className="empty-rooms-box">
            <p className="emoji">🎯</p>
            <p>No public rooms available right now.</p>
            <p style={{ marginTop: 6, fontSize: 13 }}>
              Be the first to{" "}
              <span style={{ color: "var(--indigo)", cursor: "pointer" }}
                onClick={() => navigate("/host")}>
                host a quiz!
              </span>
            </p>
          </div>
        ) : (
          <div className="public-rooms-grid">
            {publicRooms.map((room) => (
              <PublicRoomCard
                key={room.id}
                room={room}
                onJoin={() => handleJoinRoom(room)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PublicRoomCard({ room, onJoin }) {
  const spotsFilled = room.participantCount;
  const spotsTotal = room.maxParticipants;
  const isFull = spotsFilled >= spotsTotal;
  const fillPct = Math.min(
    (spotsFilled / spotsTotal) * 100, 100);

  return (
    <div className="public-room-card">

      {/* Top row — title + lock */}
      <div className="public-room-card-top">
        <p className="public-room-title">{room.quizTitle}</p>
        {room.hasPassword && (
          <span className="lock-badge">🔑 Password</span>
        )}
      </div>

      {/* Host */}
      <p className="public-room-host">
        Hosted by{" "}
        <strong style={{ color: "var(--text-secondary)" }}>
          {room.hostName}
        </strong>
      </p>

      {/* Room code */}
      <div className="public-room-code">{room.roomCode}</div>

      {/* Spots bar */}
      <div className="public-room-spots">
        <div className="public-room-spots-label">
          <span>Participants</span>
          <span>{spotsFilled} / {spotsTotal}</span>
        </div>
        <div className="spots-track">
          <div className="spots-fill" style={{
            width: `${fillPct}%`,
            background: isFull
              ? "var(--red)" : "var(--indigo)",
          }} />
        </div>
      </div>

      {/* Footer */}
      <div className="public-room-footer">
        <div className="waiting-badge">
          <div className="waiting-dot" />
          Waiting to start
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={onJoin}
          disabled={isFull}>
          {isFull ? "Room Full" : "Join →"}
        </button>
      </div>
    </div>
  );
}