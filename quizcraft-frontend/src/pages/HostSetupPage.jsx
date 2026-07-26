import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import toast from "react-hot-toast";

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];
const COUNTS = [5, 10, 15, 20];
const DIFF_CLASS = {
  EASY: "selected-green", MEDIUM: "selected-yellow", HARD: "selected-red"
};
const TIME_OPTIONS = [
  { label: "1 min", value: 60 },
  { label: "2 min", value: 120 },
  { label: "3 min", value: 180 },
  { label: "5 min", value: 300 },
  { label: "10 min", value: 600 },
  { label: "15 min", value: 900 },
];


export default function HostSetupPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=setup, 2=review questions
  const [form, setForm] = useState({
    title: "", topic: "", difficulty: "MEDIUM",
    numQuestions: 10, timeLimit: 300,
    isPublic: true,           // replaces "visibility"
    requirePassword: false,   // replaces visibility-based password
    password: "",
    maxParticipants: 20,
  });
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [replacing, setReplacing] = useState(null);
  const [creating, setCreating] = useState(false);

  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));



  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.topic.trim()) {
      toast.error("Title and topic are required"); return;
    }
    setLoading(true);
    const msgs = ["Generating questions...", "Crafting choices...",
      "Writing explanations...", "Almost ready..."];
    let i = 0;
    setLoadingMsg(msgs[0]);
    const interval = setInterval(() => {
      i = (i + 1) % msgs.length; setLoadingMsg(msgs[i]);
    }, 2000);

    try {
      const res = await axios.post("/api/quiz/generate", {
        title: form.title, topic: form.topic,
        difficulty: form.difficulty,
        numQuestions: form.numQuestions,
        timeLimit: form.timeLimit, isPublic: form.isPublic,
      });
      clearInterval(interval);
      setGeneratedQuiz(res.data);
      setStep(2);
      toast.success("Questions generated! Review before hosting.");
    } catch (err) {
      clearInterval(interval);
      toast.error(err.response?.data?.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReplace = async (question) => {
    setReplacing(question.id);
    try {
      const res = await axios.post("/api/quiz/replace-question", {
        questionId: question.id,
        topic: form.topic,
        difficulty: form.difficulty,
      });
      setGeneratedQuiz((prev) => ({
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === question.id ? res.data : q),
      }));
      toast.success("Question replaced!");
    } catch {
      toast.error("Failed to replace question");
    } finally {
      setReplacing(null);
    }
  };

  const handleDelete = async (questionId) => {
    try {
      await axios.delete(`/api/quiz/question/${questionId}`);
      setGeneratedQuiz((prev) => ({
        ...prev,
        questions: prev.questions.filter((q) => q.id !== questionId),
      }));
      toast.success("Question removed");
    } catch {
      toast.error("Failed to remove question");
    }
  };

  const handleCreateRoom = async () => {
    if (form.requirePassword && !form.password.trim()) {
      toast.error("Please enter a password or uncheck Require Password");
      return;
    }

    setCreating(true);
    try {
      const res = await axios.post("/api/room/create", {
        quizId: generatedQuiz.id,
        maxParticipants: form.maxParticipants,
        isPublic: form.isPublic,
        password: form.requirePassword
          ? form.password.trim()
          : null,
      });
      toast.success("Room created!");
      navigate(`/host-lobby/${res.data.roomCode}`,
        { replace: true });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to create room");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="page">
      <nav className="navbar">
        <button className="btn btn-ghost btn-sm"
          onClick={() => step === 2 ? setStep(1) : navigate("/")}>
          ← {step === 2 ? "Back to Setup" : "Home"}
        </button>
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{
            fontSize: 13, color: step === 1
              ? "var(--indigo)" : "var(--text-muted)"
          }}>
            1. Setup
          </span>
          <span style={{ color: "var(--border)" }}>→</span>
          <span style={{
            fontSize: 13, color: step === 2
              ? "var(--indigo)" : "var(--text-muted)"
          }}>
            2. Review
          </span>
        </div>
      </nav>

      {/* ── Step 1: Setup form ── */}
      {step === 1 && (
        <div className="content-sm">
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
              Host a Quiz
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              Set up your quiz room and invite participants
            </p>
          </div>

          <form onSubmit={handleGenerate}>

            {/* Quiz details */}
            <div className="host-setup-section">
              <p className="host-setup-section-title">Quiz Details</p>
              <div style={{
                display: "flex", flexDirection: "column",
                gap: 14
              }}>
                <div className="form-group">
                  <label className="label">Quiz Title</label>
                  <input className="input" type="text" value={form.title}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="e.g. Friday Night Trivia" required />
                </div>
                <div className="form-group">
                  <label className="label">Topic</label>
                  <textarea className="input" rows={2} value={form.topic}
                    onChange={(e) => set("topic", e.target.value)}
                    placeholder="Describe the quiz topic..." required />
                </div>
                <div className="form-group">
                  <label className="label">Difficulty</label>
                  <div className="option-group">
                    {DIFFICULTIES.map((d) => (
                      <button key={d} type="button"
                        className={`option-btn ${form.difficulty === d
                          ? DIFF_CLASS[d] : ""}`}
                        onClick={() => set("difficulty", d)}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="label">Number of Questions</label>
                  <div className="option-group">
                    {COUNTS.map((n) => (
                      <button key={n} type="button"
                        className={`option-btn ${form.numQuestions === n
                          ? "selected-indigo" : ""}`}
                        onClick={() => set("numQuestions", n)}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="label">Time Limit per Attempt</label>
                  <div className="option-group" style={{ flexWrap: "wrap" }}>
                    {TIME_OPTIONS.map((t) => (
                      <button key={t.value} type="button"
                        className={`option-btn ${form.timeLimit === t.value
                          ? "selected-indigo" : ""}`}
                        style={{ flexBasis: "30%" }}
                        onClick={() => set("timeLimit", t.value)}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Room settings */}
            <div className="host-setup-section">
              <p className="host-setup-section-title">Room Settings</p>
              <div style={{
                display: "flex", flexDirection: "column",
                gap: 14
              }}>

                {/* Visibility */}
                <div className="form-group">
                  <label className="label">Visibility</label>
                  <div style={{ display: "flex", gap: 10 }}>

                    <div
                      className={`visibility-option ${form.isPublic
                        ? "selected" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => set("isPublic", true)}>
                      <div className="visibility-option-title">
                        🌐 Public
                      </div>
                      <div className="visibility-option-desc">
                        Anyone can discover and join
                      </div>
                    </div>

                    <div
                      className={`visibility-option ${!form.isPublic
                        ? "selected" : ""}`}
                      style={{ flex: 1 }}
                      onClick={() => set("isPublic", false)}>
                      <div className="visibility-option-title">
                        🔒 Private
                      </div>
                      <div className="visibility-option-desc">
                        Only users with the room code can join
                      </div>
                    </div>
                  </div>
                </div>

                {/* Password toggle */}
                <div className="toggle-row">
                  <div className="toggle-info">
                    <p>Require Password</p>
                    <span>Participants must enter a password to join</span>
                  </div>
                  <button type="button"
                    className={`toggle-btn ${form.requirePassword
                      ? "on" : "off"}`}
                    onClick={() => {
                      set("requirePassword", !form.requirePassword);
                      if (form.requirePassword) set("password", "");
                    }}>
                    <span className="toggle-knob" />
                  </button>
                </div>

                {/* Password input — only if toggle is on */}
                {form.requirePassword && (
                  <div className="form-group">
                    <label className="label">Password</label>
                    <input className="input" type="text"
                      value={form.password}
                      onChange={(e) => set("password", e.target.value)}
                      placeholder="Set a password for this room"
                      required />
                  </div>
                )}

                {/* Max participants */}
                <div className="form-group">
                  <label className="label">Max Participants</label>
                  <input className="input" type="number"
                    min={2} max={500}
                    value={form.maxParticipants}
                    onChange={(e) =>
                      set("maxParticipants", parseInt(e.target.value))} />
                </div>
              </div>
            </div>

            <button type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}>
              {loading
                ? <><span className="spinner" /> {loadingMsg}</>
                : "✨ Generate Questions →"}
            </button>
          </form>
        </div>
      )}

      {/* ── Step 2: Review questions ── */}
      {step === 2 && generatedQuiz && (
        <div className="content-sm">
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
              Review Questions
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              Edit, replace, or remove questions before hosting.
              {" "}{generatedQuiz.questions.length} questions total.
            </p>
          </div>

          {generatedQuiz.questions.map((q, i) => (
            <div key={q.id} className="question-editor-item">
              <div className="question-editor-head">
                <div>
                  <span style={{
                    fontSize: 11, color: "var(--text-muted)",
                    marginRight: 6
                  }}>Q{i + 1}.</span>
                  <span className="question-editor-text">
                    {q.questionText}
                  </span>
                </div>
                <div className="question-editor-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleReplace(q)}
                    disabled={replacing === q.id}>
                    {replacing === q.id
                      ? <span className="spinner" />
                      : "↻ Replace"}
                  </button>
                  <button
                    className="btn btn-sm"
                    style={{
                      background: "rgba(239,68,68,0.12)",
                      color: "var(--red)", border: "none"
                    }}
                    onClick={() => handleDelete(q.id)}>
                    ✕
                  </button>
                </div>
              </div>
              <div className="question-options-row">
                {q.options?.map((opt, oi) => (
                  <span key={oi}
                    className={`question-option-pill
                      ${opt === q.correctAnswer ? "correct" : ""}`}>
                    {opt === q.correctAnswer ? "✓ " : ""}{opt}
                  </span>
                ))}
              </div>
            </div>
          ))}

          <div style={{
            marginTop: 24, display: "flex",
            flexDirection: "column", gap: 10
          }}>
            <button className="btn btn-primary btn-full btn-lg"
              onClick={handleCreateRoom} disabled={creating}>
              {creating
                ? <><span className="spinner" /> Creating room...</>
                : "🚀 Create Room & Go to Lobby"}
            </button>
            <button className="btn btn-secondary btn-full"
              onClick={() => setStep(1)}>
              ← Back to Setup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}