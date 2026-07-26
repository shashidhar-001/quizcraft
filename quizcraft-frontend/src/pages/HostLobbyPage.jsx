import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useQuizSocket from "../hooks/useQuizSocket";
import toast from "react-hot-toast";

export default function HostLobbyPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPassword, setNewPassword] = useState("");
  const [updatingPwd, setUpdatingPwd] = useState(false);
  const [starting, setStarting] = useState(false);

  const { roomEvent } = useQuizSocket(room?.id, roomCode);

  useEffect(() => { fetchRoom(); }, []);

  useEffect(() => {
    if (!roomEvent) return;
    if (roomEvent.eventType === "PARTICIPANT_JOINED")
      setParticipants(roomEvent.data);
    if (roomEvent.eventType === "PARTICIPANT_REMOVED")
      fetchParticipants();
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
      toast.error("Room not found");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    const res = await axios.get(`/api/room/${roomCode}/participants`);
    setParticipants(res.data);
  };

  const handleStart = async () => {
    if (participants.length < 1) {
      toast.error("Need at least 1 participant"); return;
    }
    setStarting(true);
    try {
      await axios.post(`/api/room/start/${roomCode}`);
      navigate(`/host-dashboard/${roomCode}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start");
      setStarting(false);
    }
  };

  const handleRemove = async (userId, name) => {
    try {
      await axios.delete(
        `/api/room/${roomCode}/participants/${userId}`);
      toast.success(`${name} removed`);
      fetchParticipants();
    } catch {
      toast.error("Failed to remove participant");
    }
  };

  const handleUpdatePassword = async () => {
    setUpdatingPwd(true);
    try {
      const res = await axios.patch(
        `/api/room/${roomCode}/password`,
        { password: newPassword || null });
      setRoom(res.data);
      setNewPassword("");
      toast.success(newPassword
        ? "Password updated" : "Password removed");
    } catch {
      toast.error("Failed to update password");
    } finally {
      setUpdatingPwd(false);
    }
  };

  if (loading) return (
    <div className="page" style={{
      display: "flex",
      alignItems: "center", justifyContent: "center",
      color: "var(--text-muted)", fontSize: 18
    }}>
      Loading lobby...
    </div>
  );

  return (
    <div className="host-lobby-layout">
      <nav className="navbar">
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {room?.isPublic ? "🌐 Public" : "🔒 Private"}
            {room?.hasPassword ? " · Password protected" : ""}
          </span>
          <span className="badge badge-indigo">Lobby</span>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate("/", { replace: true })}>
          ✕ Exit Lobby
        </button>
      </nav>

      <div className="host-lobby-body">

        {/* Left: participants */}
        <div className="host-lobby-left">
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between", marginBottom: 16
            }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: 18 }}>
                  {room?.quizTitle}
                </p>
                <p style={{
                  fontSize: 13, color: "var(--text-secondary)",
                  marginTop: 2
                }}>
                  Share room code with participants
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="room-code">{roomCode}</div>
                <button className="btn btn-secondary btn-sm"
                  style={{ marginTop: 6 }}
                  onClick={() => {
                    navigator.clipboard.writeText(roomCode);
                    toast.success("Copied!");
                  }}>
                  Copy Code
                </button>
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
              {[
                { label: "Joined", val: participants.length },
                { label: "Max", val: room?.maxParticipants },
                { label: "Questions", val: "—" },
              ].map((s) => (
                <div key={s.label} style={{
                  flex: 1, textAlign: "center",
                  background: "var(--bg-card)", borderRadius:
                    "var(--radius)", padding: "10px 0"
                }}>
                  <div style={{
                    fontSize: 20, fontWeight: 700,
                    color: "var(--indigo)"
                  }}>{s.val}</div>
                  <div style={{
                    fontSize: 11,
                    color: "var(--text-muted)"
                  }}>{s.label}</div>
                </div>
              ))}
            </div>

            <button className="btn btn-primary btn-full btn-lg"
              onClick={handleStart} disabled={starting}>
              {starting
                ? <><span className="spinner" /> Starting...</>
                : `🚀 Start Quiz (${participants.length} joined)`}
            </button>
          </div>

          {/* Participants list */}
          <div className="card">
            <p style={{
              fontWeight: 600, marginBottom: 12, fontSize: 14,
              color: "var(--text-secondary)", textTransform: "uppercase",
              letterSpacing: "0.06em", fontSize: 11
            }}>
              Participants ({participants.length})
            </p>
            {participants.length === 0 ? (
              <p style={{
                color: "var(--text-muted)", fontSize: 14,
                textAlign: "center", padding: "16px 0"
              }}>
                Waiting for participants to join...
              </p>
            ) : (
              <div style={{
                display: "flex", flexDirection: "column",
                gap: 8
              }}>
                {participants.map((p) => (
                  <div key={p.userId} className="participant-item"
                    style={{ justifyContent: "space-between" }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center", gap: 10
                    }}>
                      <div className="avatar">
                        {p.name[0].toUpperCase()}
                      </div>
                      <span style={{
                        fontSize: 14,
                        fontWeight: 500
                      }}>{p.name}</span>
                    </div>
                    <button
                      className="btn btn-sm"
                      style={{
                        background: "rgba(239,68,68,0.1)",
                        color: "var(--red)", border: "none",
                        fontSize: 12
                      }}
                      onClick={() => handleRemove(p.userId, p.name)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: settings */}
        <div className="host-lobby-right">
          <div className="card">
            <p style={{
              fontWeight: 600, fontSize: 13,
              textTransform: "uppercase", letterSpacing: "0.06em",
              color: "var(--text-secondary)", marginBottom: 16
            }}>
              Room Settings
            </p>

            <div style={{ marginBottom: 16 }}>
              <label className="label">
                {room?.hasPassword
                  ? "Change / Remove Password"
                  : "Add Password"}
              </label>
              <input className="input" type="text"
                placeholder={room?.hasPassword
                  ? "New password (empty to remove)"
                  : "Set a password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ marginBottom: 8 }} />
              <button className="btn btn-secondary btn-full btn-sm"
                onClick={handleUpdatePassword} disabled={updatingPwd}>
                {updatingPwd
                  ? <span className="spinner" />
                  : room?.hasPassword ? "Update Password" : "Set Password"}
              </button>
            </div>

            <div style={{
              background: "var(--bg-card)", borderRadius:
                "var(--radius)", padding: 12, fontSize: 13
            }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                marginBottom: 6
              }}>
                <span style={{ color: "var(--text-muted)" }}>Status</span>
                <span className="badge badge-indigo">{room?.status}</span>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between",
                marginBottom: 6
              }}>
                <span style={{ color: "var(--text-muted)" }}>Visibility</span>
                <span>{room?.isPublic ? "Public" : "Private"}</span>
              </div>
              <div style={{
                display: "flex",
                justifyContent: "space-between"
              }}>
                <span style={{ color: "var(--text-muted)" }}>Password</span>
                <span>{room?.hasPassword ? "Yes" : "No"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}