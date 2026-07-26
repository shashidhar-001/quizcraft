import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useQuizSocket from "../hooks/useQuizSocket";
import Leaderboard from "../components/Leaderboard";
import toast from "react-hot-toast";

export default function HostDashboardPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [submittedCount, setSubmittedCount] = useState(0);

  const { leaderboard, roomEvent } = useQuizSocket(
    room?.id, roomCode);

  useEffect(() => { fetchRoom(); }, []);

  useEffect(() => {
    if (leaderboard.length > 0) {
      setLeaderboardData(leaderboard);
      setSubmittedCount(leaderboard.length);
    }
  }, [leaderboard]);

  useEffect(() => {
    if (!roomEvent) return;
    if (roomEvent.eventType === "PARTICIPANT_JOINED")
      setParticipants(roomEvent.data);
    if (roomEvent.eventType === "QUIZ_FINISHED")
      toast.success("All participants have submitted!");
  }, [roomEvent]);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handlePop = () => {
      navigate("/", { replace: true });
    };

    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  const fetchRoom = async () => {
    try {
      const [roomRes, pRes] = await Promise.all([
        axios.get(`/api/room/${roomCode}`),
        axios.get(`/api/room/${roomCode}/participants`),
      ]);
      setRoom(roomRes.data);
      setParticipants(pRes.data);
    } catch {
      toast.error("Failed to load room");
    }
  };

  const handleFinish = async () => {
    navigate("/");
  };

  return (
    <div className="host-dashboard-layout">
      <nav className="navbar">
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>
            {room?.quizTitle}
          </span>
          <span className="badge badge-indigo">
            {room?.status === "ACTIVE" ? "🟢 Live" : "✅ Finished"}
          </span>
        </div>
        <button className="btn btn-secondary btn-sm"
          onClick={handleFinish}>
          End & Exit
        </button>
      </nav>

      <div className="host-dashboard-body">
        <div className="host-dashboard-main">

          {/* Stats */}
          <div className="stat-row">
            <div className="stat-box">
              <div className="stat-box-val">
                {participants.length}
              </div>
              <div className="stat-box-label">Participants</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-val">{submittedCount}</div>
              <div className="stat-box-label">Submitted</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-val">
                {participants.length - submittedCount}
              </div>
              <div className="stat-box-label">Remaining</div>
            </div>
          </div>

          {/* Participants grid */}
          <div className="card">
            <p style={{
              fontWeight: 600, fontSize: 13,
              textTransform: "uppercase", letterSpacing: "0.06em",
              color: "var(--text-secondary)", marginBottom: 14
            }}>
              Participants
            </p>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(160px,1fr))",
              gap: 10
            }}>
              {participants.map((p) => {
                const submitted = leaderboardData.some(
                  (l) => l.userId === p.userId);
                return (
                  <div key={p.userId}
                    style={{
                      background: submitted
                        ? "rgba(34,197,94,0.08)"
                        : "var(--bg-card)",
                      border: `1px solid ${submitted
                        ? "rgba(34,197,94,0.25)"
                        : "var(--border)"}`,
                      borderRadius: "var(--radius)",
                      padding: "10px 12px",
                      display: "flex", alignItems: "center", gap: 10
                    }}>
                    <div className="avatar"
                      style={{ width: 28, height: 28, fontSize: 11 }}>
                      {p.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>
                        {p.name}
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: submitted
                          ? "var(--green)" : "var(--text-muted)"
                      }}>
                        {submitted ? "✓ Submitted" : "Attempting..."}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="host-dashboard-side">
          <div className="leaderboard-card">
            <p className="leaderboard-title">Live Leaderboard</p>
            <Leaderboard entries={leaderboardData} />
            {leaderboardData.length === 0 && (
              <p style={{
                color: "var(--text-muted)", fontSize: 13,
                textAlign: "center", padding: "20px 0"
              }}>
                Waiting for submissions...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}