import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("history");
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);
  const { setAuth, token } = useAuthStore();


  

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      toast.error("Name cannot be empty"); return;
    }
    setSaving(true);
    try {
      const res = await axios.put("/api/profile",
        { name: editName.trim() });
      setProfile(res.data);
      // Update auth store so navbar shows new name
      const user = JSON.parse(
        localStorage.getItem("user") || "{}");
      setAuth(token, { ...user, name: editName.trim() });
      setEditMode(false);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    axios.get("/api/profile")
      .then((r) => setProfile(r.data))
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (s) => s
    ? `${Math.floor(s / 60) > 0 ? Math.floor(s / 60) + "m " : ""}${s % 60}s`
    : "—";

  const fmtDate = (d) => d
    ? new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric"
    })
    : "—";

  if (loading) return (
    <div className="page" style={{
      display: "flex",
      alignItems: "center", justifyContent: "center",
      color: "var(--text-muted)", fontSize: 18
    }}>
      Loading profile...
    </div>
  );

  return (
    <div className="page">

      {/* Profile header */}
      <div className="profile-header">
        <nav className="navbar" style={{
          background: "transparent",
          border: "none", padding: "0 0 16px"
        }}>
          <button className="btn btn-ghost btn-sm"
            onClick={() => navigate("/")}>
            ← Home
          </button>
          <div className="navbar-logo">Quiz<span>Craft</span></div>
          <button className="btn btn-ghost btn-sm"
            onClick={() => { logout(); navigate("/login"); }}>
            Logout
          </button>
        </nav>

        <div className="profile-header-inner">
          <div className="profile-avatar">
            {profile?.avatarUrl
              ? <img src={profile.avatarUrl} alt="avatar"
                style={{
                  width: "100%", height: "100%",
                  borderRadius: "50%", objectFit: "cover"
                }} />
              : profile?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            {editMode ? (
              <div style={{
                display: "flex", gap: 8,
                alignItems: "center", marginBottom: 6
              }}>
                <input className="input"
                  style={{
                    fontSize: 18, fontWeight: 700,
                    padding: "6px 12px", width: 200
                  }}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && handleSaveProfile()}
                  autoFocus />
                <button className="btn btn-primary btn-sm"
                  onClick={handleSaveProfile}
                  disabled={saving}>
                  {saving
                    ? <span className="spinner" /> : "Save"}
                </button>
                <button className="btn btn-secondary btn-sm"
                  onClick={() => setEditMode(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <div style={{
                display: "flex", alignItems: "center",
                gap: 10, marginBottom: 2
              }}>
                <p className="profile-name">{profile?.name}</p>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditName(profile?.name || "");
                    setEditMode(true);
                  }}>
                  ✏️ Edit
                </button>
              </div>
            )}
            <p className="profile-email">{profile?.email}</p>
            <p className="profile-since">
              Member since {fmtDate(profile?.createdAt)}
              {" · "}
              {profile?.authType === "google"
                ? "Google account" : "Email account"}
            </p>
          </div>
        </div>
      </div>

      <div className="content">

        {/* Stats */}
        <div className="profile-stats">
          {[
            {
              label: "Quizzes Attempted", val: profile?.totalAttempts,
              color: "var(--indigo)"
            },
            {
              label: "Quizzes Hosted", val: profile?.totalHosted,
              color: "var(--green)"
            },
            {
              label: "Avg Score",
              val: `${profile?.averageScore ?? 0}%`,
              color: "var(--yellow)"
            },
            {
              label: "Best Score",
              val: `${profile?.bestScore ?? 0}%`,
              color: "var(--red)"
            },
          ].map((s) => (
            <div key={s.label} className="stat-box">
              <div className="stat-box-val"
                style={{ color: s.color }}>{s.val}</div>
              <div className="stat-box-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs">
          {[
            { key: "history", label: "Attempt History" },
            { key: "hosted", label: "Hosted Quizzes" },
          ].map((t) => (
            <button key={t.key}
              className={`tab-btn ${activeTab === t.key ? "active" : ""}`}
              onClick={() => setActiveTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Attempt history */}
        {activeTab === "history" && (
          <div>
            {profile?.attemptHistory?.length === 0 ? (
              <div className="empty-state">
                <p>No quiz attempts yet</p>
                <button className="btn btn-primary"
                  onClick={() => navigate("/attempt")}>
                  Attempt a Quiz
                </button>
              </div>
            ) : (
              profile?.attemptHistory?.map((a) => {
                const pct = a.total > 0
                  ? Math.round((a.score / a.total) * 100) : 0;
                const scoreColor = pct >= 80 ? "var(--green)"
                  : pct >= 50 ? "var(--yellow)" : "var(--red)";
                return (
                  <div key={a.attemptId}
                    className="history-item"
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedAttempt(a)}>
                    <div className="history-icon">
                      {a.solo ? "🧠" : "🏆"}
                    </div>
                    <div className="history-info">
                      <p className="history-title">{a.quizTitle}</p>
                      <p className="history-meta">
                        {a.solo ? "Solo" : "Multiplayer"}
                        {" · "}{fmt(a.timeTaken)}
                        {" · "}{fmtDate(a.submittedAt)}
                      </p>
                    </div>
                    <div className="history-score"
                      style={{
                        color: (() => {
                          const p = a.total > 0
                            ? Math.round((a.score / a.total) * 100) : 0;
                          return p >= 80 ? "var(--green)"
                            : p >= 50 ? "var(--yellow)" : "var(--red)";
                        })()
                      }}>
                      {a.total > 0
                        ? Math.round((a.score / a.total) * 100) + "%"
                        : "—"}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Hosted quizzes */}
        {activeTab === "hosted" && (
          <div>
            {profile?.hostedQuizzes?.length === 0 ? (
              <div className="empty-state">
                <p>You haven't hosted any quizzes yet</p>
                <button className="btn btn-primary"
                  onClick={() => navigate("/host")}>
                  Host a Quiz
                </button>
              </div>
            ) : (
              profile?.hostedQuizzes?.map((r) => (
                <div key={r.id} className="history-item">
                  <div className="history-icon">🚀</div>
                  <div className="history-info">
                    <p className="history-title">{r.quizTitle}</p>
                    <p className="history-meta">
                      {r.isPublic ? "Public" : "Private"}
                      {r.hasPassword ? " · Password" : ""}
                      {" · "}{r.participantCount} participants
                      {" · "}{fmtDate(r.createdAt)}
                    </p>
                  </div>
                  <span className={`badge ${r.status === "FINISHED"
                    ? "badge-easy" : r.status === "ACTIVE"
                      ? "badge-medium" : "badge-indigo"}`}>
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedAttempt && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.7)", zIndex: 1000,
          display: "flex", alignItems: "center",
          justifyContent: "center", padding: 24
        }}
          onClick={() => setSelectedAttempt(null)}>
          <div style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            borderRadius: 20, padding: 28, maxWidth: 420,
            width: "100%", position: "relative"
          }}
            onClick={(e) => e.stopPropagation()}>
            <button
              style={{
                position: "absolute", top: 16, right: 16,
                background: "none", border: "none",
                color: "var(--text-muted)", fontSize: 20,
                cursor: "pointer"
              }}
              onClick={() => setSelectedAttempt(null)}>
              ✕
            </button>

            <p style={{
              fontSize: 18, fontWeight: 700,
              marginBottom: 4
            }}>
              {selectedAttempt.quizTitle}
            </p>
            <p style={{
              fontSize: 13, color: "var(--text-muted)",
              marginBottom: 20
            }}>
              {selectedAttempt.solo ? "Solo Quiz" : "Multiplayer"}
              {" · "}{fmtDate(selectedAttempt.submittedAt)}
            </p>

            {[
              {
                label: "Score",
                val: `${selectedAttempt.score}/${selectedAttempt.total}`
              },
              {
                label: "Percentage",
                val: `${Math.round((selectedAttempt.score /
                  selectedAttempt.total) * 100)}%`
              },
              {
                label: "Time Taken",
                val: fmt(selectedAttempt.timeTaken)
              },
              {
                label: "Type",
                val: selectedAttempt.solo
                  ? "Solo" : "Multiplayer"
              },
            ].map((r) => (
              <div key={r.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px 0",
                  borderBottom: "1px solid var(--border)",
                  fontSize: 14
                }}>
                <span style={{ color: "var(--text-muted)" }}>
                  {r.label}
                </span>
                <span style={{ fontWeight: 600 }}>{r.val}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}