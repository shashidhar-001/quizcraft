import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [myQuizzes, setMyQuizzes] = useState([]);
  const [publicQuizzes, setPublicQuizzes] = useState([]);
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("my");

  useEffect(() => { fetchQuizzes(); }, []);

  const fetchQuizzes = async () => {
    try {
      const [myRes, pubRes] = await Promise.all([
        axios.get("/api/quiz/my"),
        axios.get("/api/quiz/public"),
      ]);
      setMyQuizzes(myRes.data);
      setPublicQuizzes(pubRes.data);
    } catch {
      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (quizId) => {
    try {
      const res = await axios.post("/api/room/create", { quizId });
      toast.success(`Room created!`);
      navigate(`/lobby/${res.data.roomCode}`);
    } catch {
      toast.error("Failed to create room");
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode.trim()) { toast.error("Enter a room code"); return; }
    try {
      await axios.post(`/api/room/join/${joinCode.toUpperCase()}`);
      navigate(`/lobby/${joinCode.toUpperCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Room not found");
    }
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  const quizzesToShow = activeTab === "my" ? myQuizzes : publicQuizzes;

  return (
    <div className="page">

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-logo">
          Quiz<span>Craft</span>
        </div>
        <div className="navbar-actions">
          <span style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Hey, <strong style={{ color: "var(--text-primary)" }}>
              {user?.name}
            </strong>
          </span>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate("/generate")}>
            + Generate Quiz
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="content">

        {/* Join room */}
        <div className="card" style={{ marginBottom: 24 }}>
          <p className="section-title">Join a Room</p>
          <div className="join-row">
            <input
              className="input join-input"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleJoinRoom()}
              placeholder="ENTER CODE"
              maxLength={6}
            />
            <button className="btn btn-primary" onClick={handleJoinRoom}>
              Join
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {["my", "public"].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}>
              {tab === "my" ? "My Quizzes" : "Public Quizzes"}
            </button>
          ))}
        </div>

        {/* Quiz list */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 0",
            color: "var(--text-muted)" }}>
            Loading quizzes...
          </div>
        ) : quizzesToShow.length === 0 ? (
          <div className="empty-state">
            <p>
              {activeTab === "my"
                ? "You haven't created any quizzes yet"
                : "No public quizzes available"}
            </p>
            {activeTab === "my" && (
              <button className="btn btn-primary"
                onClick={() => navigate("/generate")}>
                Generate your first quiz
              </button>
            )}
          </div>
        ) : (
          <div className="grid-2">
            {quizzesToShow.map((quiz) => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                isOwner={activeTab === "my"}
                onHost={() => handleCreateRoom(quiz.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QuizCard({ quiz, isOwner, onHost }) {
  const diffClass = {
    EASY: "badge-easy", MEDIUM: "badge-medium", HARD: "badge-hard"
  };

  return (
    <div className="quiz-card">
      <div className="quiz-card-header">
        <span className="quiz-card-title">{quiz.title}</span>
        <span className={`badge ${diffClass[quiz.difficulty]}`}>
          {quiz.difficulty}
        </span>
      </div>
      <p className="quiz-card-topic">{quiz.topic}</p>
      <div className="quiz-card-meta">
        <span>📝 {quiz.numQuestions} questions</span>
        <span>⏱ {Math.floor(quiz.timeLimit / 60)}m {quiz.timeLimit % 60}s</span>
        {!isOwner && <span>👤 {quiz.createdBy}</span>}
      </div>
      <button className="btn btn-primary btn-full"
        style={{ marginTop: 8 }} onClick={onHost}>
        Host this Quiz
      </button>
    </div>
  );
}