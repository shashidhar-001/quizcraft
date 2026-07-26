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

export default function AttemptSetupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", topic: "", difficulty: "MEDIUM",
    numQuestions: 10, timeLimit: 300,
  });
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [generatedQuiz, setGeneratedQuiz] = useState(null);

  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.topic.trim()) {
      toast.error("Title and topic are required"); return;
    }
    setLoading(true);
    const msgs = [
      "Generating questions...", "Crafting answer choices...",
      "Writing AI explanations...", "Almost ready...",
    ];
    let i = 0;
    setLoadingMsg(msgs[0]);
    const interval = setInterval(() => {
      i = (i + 1) % msgs.length;
      setLoadingMsg(msgs[i]);
    }, 2000);

    try {
      const res = await axios.post("/api/quiz/solo", form);
      clearInterval(interval);
      setGeneratedQuiz(res.data);  // show preview instead
      toast.success("Quiz ready!");
    } catch (err) {
      clearInterval(interval);
      toast.error(err.response?.data?.message
        || "Failed to generate");
    } finally {
      setLoading(false);
    }
  };
  // Quiz ready preview
  if (generatedQuiz) {
    return (
      <div className="page">
        <nav className="navbar">
          <button className="btn btn-ghost btn-sm"
            onClick={() => setGeneratedQuiz(null)}>
            ← Change Settings
          </button>
          <div className="navbar-logo">
            Quiz<span>Craft</span>
          </div>
          <div style={{ width: 80 }} />
        </nav>

        <div className="content-sm"
          style={{ paddingTop: 48, textAlign: "center" }}>

          <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>

          <h2 style={{
            fontSize: 28, fontWeight: 800,
            marginBottom: 8
          }}>
            Your Quiz is Ready!
          </h2>

          <p style={{
            color: "var(--text-secondary)",
            fontSize: 15, marginBottom: 32
          }}>
            {generatedQuiz.title}
          </p>

          {/* Quiz details */}
          <div className="card" style={{
            textAlign: "left",
            marginBottom: 28
          }}>
            {[
              { label: "Topic", val: generatedQuiz.topic },
              { label: "Difficulty", val: generatedQuiz.difficulty },
              { label: "Questions", val: generatedQuiz.numQuestions },
              {
                label: "Time Limit",
                val: `${Math.floor(generatedQuiz.timeLimit / 60)}m ${generatedQuiz.timeLimit % 60}s`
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

          <button
            className="btn btn-primary btn-full btn-lg"
            onClick={() =>
              navigate(`/solo-quiz/${generatedQuiz.id}`)}>
            🚀 Start Quiz
          </button>

          <button
            className="btn btn-ghost btn-full"
            style={{ marginTop: 10 }}
            onClick={() => setGeneratedQuiz(null)}>
            ← Change Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <nav className="navbar">
        <button className="btn btn-ghost btn-sm"
          onClick={() => navigate("/")}>← Back</button>
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <div style={{ width: 80 }} />
      </nav>

      <div className="content-sm">
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
            Attempt a Quiz
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            AI will generate a fresh quiz just for you
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="card"
            style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            <div className="form-group">
              <label className="label">Quiz Title</label>
              <input className="input" type="text" value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. React Hooks Deep Dive" required />
            </div>

            <div className="form-group">
              <label className="label">Topic</label>
              <textarea className="input" rows={3} value={form.topic}
                onChange={(e) => set("topic", e.target.value)}
                placeholder="Describe what the quiz should cover..."
                required />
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
              <label className="label">Time Limit</label>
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

            <button type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}>
              {loading
                ? <><span className="spinner" /> {loadingMsg}</>
                : "✨ Generate & Start"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}