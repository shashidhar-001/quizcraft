import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import toast from "react-hot-toast";

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];
const COUNTS = [5, 10, 15, 20];
const TIME_OPTIONS = [
  { label: "1 minute",   value: 60  },
  { label: "2 minutes",  value: 120 },
  { label: "3 minutes",  value: 180 },
  { label: "5 minutes",  value: 300 },
  { label: "10 minutes", value: 600 },
  { label: "15 minutes", value: 900 },
];

const DIFF_SELECTED = {
  EASY: "selected-green", MEDIUM: "selected-yellow", HARD: "selected-red"
};

export default function GenerateQuizPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", topic: "", difficulty: "MEDIUM",
    numQuestions: 10, timeLimit: 300, isPublic: true,
  });
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");

  const set = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.topic.trim()) {
      toast.error("Title and topic are required"); return;
    }
    setLoading(true);
    const msgs = [
      "Asking Gemini to generate questions...",
      "Crafting questions for your topic...",
      "Generating answer choices...",
      "Writing explanations...",
      "Almost done...",
    ];
    let i = 0;
    setLoadingMsg(msgs[0]);
    const interval = setInterval(() => {
      i = (i + 1) % msgs.length;
      setLoadingMsg(msgs[i]);
    }, 2000);

    try {
      await axios.post("/api/quiz/generate", form);
      clearInterval(interval);
      toast.success("Quiz generated!");
      navigate("/");
    } catch (err) {
      clearInterval(interval);
      toast.error(err.response?.data?.message || "Generation failed");
    } finally {
      setLoading(false);
      setLoadingMsg("");
    }
  };

  return (
    <div className="page">

      {/* Navbar */}
      <nav className="navbar">
        <button className="btn btn-ghost btn-sm"
          onClick={() => navigate("/")}>
          ← Back
        </button>
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <div style={{ width: 80 }} />
      </nav>

      <div className="content-sm">
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
            Generate a Quiz
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Describe a topic and let AI build the quiz for you
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ display: "flex",
            flexDirection: "column", gap: 20 }}>

            {/* Title */}
            <div className="form-group">
              <label className="label">Quiz Title</label>
              <input className="input" type="text"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Java OOP Fundamentals" required />
            </div>

            {/* Topic */}
            <div className="form-group">
              <label className="label">Topic / Description</label>
              <textarea className="input" rows={3}
                value={form.topic}
                onChange={(e) => set("topic", e.target.value)}
                placeholder="e.g. Object oriented programming in Java — inheritance, polymorphism, encapsulation"
                required />
              <span style={{ fontSize: 12, color: "var(--text-muted)",
                marginTop: 4 }}>
                More detail = better questions
              </span>
            </div>

            {/* Difficulty */}
            <div className="form-group">
              <label className="label">Difficulty</label>
              <div className="option-group">
                {DIFFICULTIES.map((d) => (
                  <button key={d} type="button"
                    className={`option-btn ${form.difficulty === d
                      ? DIFF_SELECTED[d] : ""}`}
                    onClick={() => set("difficulty", d)}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Question count */}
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

            {/* Time limit */}
            <div className="form-group">
              <label className="label">Time Limit</label>
              <select className="input"
                value={form.timeLimit}
                onChange={(e) => set("timeLimit", parseInt(e.target.value))}>
                {TIME_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Visibility toggle */}
            <div className="toggle-row">
              <div className="toggle-info">
                <p>Make quiz public</p>
                <span>Public quizzes appear on the dashboard for everyone</span>
              </div>
              <button type="button"
                className={`toggle-btn ${form.isPublic ? "on" : "off"}`}
                onClick={() => set("isPublic", !form.isPublic)}>
                <span className="toggle-knob" />
              </button>
            </div>

            {/* Submit */}
            <button type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}>
              {loading
                ? <><span className="spinner" /> {loadingMsg}</>
                : "✨ Generate Quiz"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}