import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import axios from "../api/axiosInstance";
import toast from "react-hot-toast";

export default function SoloResultsPage() {
  const { attemptId } = useParams();
  const [searchParams] = useSearchParams();
  const quizId = searchParams.get("quizId");
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [hosting, setHosting] = useState(false);
  const [showHostForm, setShowHostForm] = useState(false);
  const [hostForm, setHostForm] = useState({
    maxParticipants: 20,
    isPublic: true,
    password: "",
  });

  useEffect(() => {
    Promise.all([
      axios.get(`/api/attempt/${attemptId}/result`),
      quizId ? axios.get(`/api/quiz/${quizId}`) : Promise.resolve(null),
    ]).then(([resRes, quizRes]) => {
      setResult(resRes.data);
      if (quizRes) setQuiz(quizRes.data);
    }).catch(() => toast.error("Failed to load results"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    const handlePop = () => {
      window.location.replace("/");
    };
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  const toggle = (id) =>
    setExpanded((p) => ({ ...p, [id]: !p[id] }));

  const expandAll = () => {
    const all = {};
    result.answers.forEach((a) => (all[a.questionId] = true));
    setExpanded(all);
  };

  const handleHostQuiz = async () => {
    if (!quizId) { toast.error("Quiz ID not found"); return; }
    setHosting(true);
    try {
      const res = await axios.post("/api/room/create", {
        quizId: parseInt(quizId),
        maxParticipants: hostForm.maxParticipants,
        isPublic: hostForm.isPublic,
        // Only send password if not empty
        password: hostForm.password.trim() || null,
      });
      toast.success("Room created!");
      navigate(`/host-lobby/${res.data.roomCode}`);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to create room");
    } finally {
      setHosting(false);
    }
  };

  if (loading) return (
    <div className="page" style={{
      display: "flex", alignItems: "center",
      justifyContent: "center", color: "var(--text-muted)", fontSize: 18
    }}>
      Loading results...
    </div>
  );

  if (!result) return (
    <div className="page" style={{
      display: "flex", alignItems: "center",
      justifyContent: "center"
    }}>
      Result not found.
    </div>
  );

  const pct = Math.round((result.score / result.total) * 100);
  const wrong = result.total - result.score;
  const scoreClass = pct >= 80 ? "green" : pct >= 50 ? "yellow" : "red";
  const msg = pct === 100 ? "Perfect Score! 🎉"
    : pct >= 80 ? "Great job! 🔥"
      : pct >= 60 ? "Good effort! 👍"
        : pct >= 40 ? "Keep practicing! 💪"
          : "Don't give up! 📚";
  const fmt = (s) => s
    ? `${Math.floor(s / 60) > 0 ? Math.floor(s / 60) + "m " : ""}${s % 60}s`
    : "—";

  return (
    <div className="page">
      <nav className="navbar">
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <button className="btn btn-ghost btn-sm"
          onClick={() => navigate("/")}>
          ← Home
        </button>
      </nav>

      <div className="content-sm">

        {/* Score card */}
        <div className="score-card">
          <p style={{
            fontSize: 12, textTransform: "uppercase",
            letterSpacing: "0.08em", color: "var(--text-muted)",
            marginBottom: 8
          }}>
            Your Score
          </p>
          <div className={`score-percent ${scoreClass}`}>{pct}%</div>
          <p className="score-message">{msg}</p>
          <div className="stats-row">
            {[
              { label: "Correct", val: result.score, color: "var(--green)" },
              { label: "Wrong", val: wrong, color: "var(--red)" },
              { label: "Total", val: result.total, color: "#818cf8" },
              { label: "Time", val: fmt(result.timeTaken), color: "var(--yellow)" },
            ].map((s) => (
              <div key={s.label} className="stat-badge"
                style={{ background: s.color + "18" }}>
                <div className="val" style={{ color: s.color }}>{s.val}</div>
                <div className="lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress-wrap">
          <div className="progress-labels">
            <span>Accuracy</span>
            <span>{result.score}/{result.total} correct</span>
          </div>
          <div className="progress-track">
            <div className={`progress-fill ${scoreClass}`}
              style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Host this quiz */}
        {quizId && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between", marginBottom:
                showHostForm ? 16 : 0
            }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: 15 }}>
                  🏆 Host this Quiz
                </p>
                <p style={{
                  fontSize: 13, color: "var(--text-secondary)",
                  marginTop: 2
                }}>
                  Challenge others with the same quiz in a live room
                </p>
              </div>
              <button
                className={`btn btn-sm ${showHostForm
                  ? "btn-secondary" : "btn-primary"}`}
                onClick={() => setShowHostForm((p) => !p)}>
                {showHostForm ? "Cancel" : "Host it →"}
              </button>
            </div>

            {showHostForm && (
              <div style={{
                display: "flex", flexDirection: "column",
                gap: 14, paddingTop: 4
              }}>

                <div className="form-group">
                  <label className="label">Max Participants</label>
                  <input className="input" type="number"
                    min={2} max={500}
                    value={hostForm.maxParticipants}
                    onChange={(e) => setHostForm((p) => ({
                      ...p, maxParticipants: parseInt(e.target.value)
                    }))} />
                </div>

                <div className="form-group">
                  <label className="label">
                    Password (optional)
                  </label>
                  <input className="input" type="text"
                    placeholder="Leave empty for no password"
                    value={hostForm.password}
                    onChange={(e) => setHostForm((p) => ({
                      ...p, password: e.target.value
                    }))} />
                </div>

                <div className="toggle-row">
                  <div className="toggle-info">
                    <p>Make room public</p>
                    <span>Public rooms are visible to everyone</span>
                  </div>
                  <button type="button"
                    className={`toggle-btn ${hostForm.isPublic
                      ? "on" : "off"}`}
                    onClick={() => setHostForm((p) => ({
                      ...p, isPublic: !p.isPublic
                    }))}>
                    <span className="toggle-knob" />
                  </button>
                </div>

                <button className="btn btn-primary btn-full"
                  onClick={handleHostQuiz} disabled={hosting}>
                  {hosting
                    ? <><span className="spinner" /> Creating room...</>
                    : "Create Room →"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Question breakdown */}
        <div className="breakdown-header">
          <p className="section-title" style={{ margin: 0 }}>
            Question Breakdown
          </p>
          <div className="breakdown-actions">
            <button className="btn-outline indigo" onClick={expandAll}>
              Expand All
            </button>
            <button className="btn-outline"
              onClick={() => setExpanded({})}>
              Collapse All
            </button>
          </div>
        </div>

        {result.answers.map((a, i) => {
          const isCorrect = a.correct;
          const isSkipped = !a.selectedAnswer;
          const status = isSkipped ? "skipped"
            : isCorrect ? "correct" : "wrong";

          return (
            <div key={a.questionId} className={`answer-card ${status}`}>
              <button className="answer-card-head"
                onClick={() => toggle(a.questionId)}>
                <div className={`answer-status ${status}`}>
                  {isSkipped ? "—" : isCorrect ? "✓" : "✗"}
                </div>
                <div className="answer-question">
                  <span style={{
                    color: "var(--text-muted)",
                    fontSize: 12, marginRight: 6
                  }}>
                    Q{i + 1}.
                  </span>
                  {a.questionText}
                </div>
                <span className={`answer-chevron
                  ${expanded[a.questionId] ? "open" : ""}`}>▼</span>
              </button>

              {expanded[a.questionId] && (
                <div className="answer-body">
                  <div>
                    <p className="answer-detail-label">Your answer</p>
                    <p className={`answer-detail-value ${status}`}>
                      {isSkipped ? "Not answered" : a.selectedAnswer}
                    </p>
                  </div>
                  {!isCorrect && (
                    <div>
                      <p className="answer-detail-label">Correct answer</p>
                      <p className="answer-detail-value correct">
                        {a.correctAnswer}
                      </p>
                    </div>
                  )}
                  {a.explanation && (
                    <div className="explanation-box">
                      <p className="explanation-label">✦ AI Explanation</p>
                      <p className="explanation-text">{a.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <div className="results-actions">
          <button className="btn btn-primary"
            onClick={() => navigate("/attempt")}>
            Try Another Quiz
          </button>
          <button className="btn btn-secondary"
            onClick={() => navigate("/")}>
            Home
          </button>
        </div>
      </div>
    </div>
  );
}