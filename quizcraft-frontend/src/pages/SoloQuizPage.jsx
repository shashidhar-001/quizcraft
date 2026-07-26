import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import toast from "react-hot-toast";


export default function SoloQuizPage() {
  const answersRef = useRef({});
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showExitModal, setShowExitModal] = useState(false);

  const timerRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    axios.get(`/api/quiz/${quizId}`)
      .then((r) => { setQuiz(r.data); setLoading(false); })
      .catch(() => { toast.error("Failed to load quiz"); setLoading(false); });
  }, []);


  useEffect(() => {
    if (!quiz) return;
    setTimeLeft(quiz.timeLimit);
    startRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setTimeLeft((p) => {
        if (p <= 1) { clearInterval(timerRef.current); submit(); return 0; }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz]);

  useEffect(() => {
    if (submitted) return;

    window.history.pushState(null, "", window.location.href);

    const handlePop = () => {
      // Push state again immediately to prevent navigation
      window.history.pushState(null, "", window.location.href);
      // Show custom modal instead of browser confirm
      setShowExitModal(true);
    };

    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, [submitted]);

  const handleConfirmExit = () => {
    clearInterval(timerRef.current);
    setShowExitModal(false);
    navigate("/", { replace: true });
  };

  const handleCancelExit = () => {
    setShowExitModal(false);
    window.history.pushState(null, "", window.location.href);
  };

  const setAnswer = (qId, val) => {
    if (submitted) return;

    setAnswers((p) => {
      const updated = { ...p, [qId]: val };
      answersRef.current = updated;
      return updated;
    });
  };

  const submit = async () => {
    if (submitted) return;
    setSubmitted(true);
    clearInterval(timerRef.current);
    const timeTaken = Math.floor((Date.now() - startRef.current) / 1000);
    const currentAnswers = answersRef.current;

    const answerList = quiz.questions.map((q) => ({
      questionId: q.id,
      selectedAnswer: currentAnswers[q.id] || "",
    }));
    try {
      const res = await axios.post("/api/attempt/submit-solo", {
        roomId: null, timeTaken, answers: answerList,
      });
      navigate(`/solo-results/${res.data.attemptId}?quizId=${quizId}`);
    } catch {
      toast.error("Submit failed");
      setSubmitted(false);
    }
  };

  const fmt = (s) => s === null ? "--:--"
    : `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const timerClass = timeLeft <= 10 ? "red"
    : timeLeft <= 30 ? "yellow" : "green";

  const answered = Object.keys(answers).length;

  // If already selected, deselect. Otherwise select.
  const handleOptionClick = (qId, opt) => {
    if (submitted) return;
    setAnswer(qId, answers[qId] === opt ? null : opt);
  };

  if (loading) return (
    <div className="page" style={{
      display: "flex", alignItems: "center",
      justifyContent: "center", color: "var(--text-muted)", fontSize: 18
    }}>
      Loading quiz...
    </div>
  );

  return (
    <div className="solo-layout">

      {/* Left sidebar */}
      <div className="solo-sidebar">
        <p className="solo-sidebar-title">Quiz Info</p>
        <div className="solo-sidebar-info">
          <div className="solo-info-row">
            <span className="solo-info-label">Title</span>
            <span className="solo-info-value">{quiz?.title}</span>
          </div>
          <div className="solo-info-row">
            <span className="solo-info-label">Topic</span>
            <span className="solo-info-value">{quiz?.topic}</span>
          </div>
          <div className="solo-info-row">
            <span className="solo-info-label">Difficulty</span>
            <span className="solo-info-value">{quiz?.difficulty}</span>
          </div>
          <div className="solo-info-row">
            <span className="solo-info-label">Progress</span>
            <span className="solo-info-value">
              {answered}/{quiz?.questions?.length}
            </span>
          </div>
        </div>

        <p className="solo-sidebar-title">Questions</p>
        <div className="solo-progress-list">
          {quiz?.questions?.map((q, i) => (
            <div key={q.id} className="solo-progress-item">
              <div className={`solo-progress-dot
                ${answers[q.id] ? "answered" : ""}`} />
              <span>Q{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div className="solo-main">

        {/* Top bar */}
        <div className="solo-topbar">
          <p style={{ fontWeight: 600, fontSize: 15 }}>{quiz?.title}</p>
          <div className={`timer ${timerClass}`}>{fmt(timeLeft)}</div>
          <button className="btn btn-primary"
            onClick={submit} disabled={submitted}>
            {submitted ? "Submitting..." : "Submit"}
          </button>
        </div>

        {/* Questions */}
        <div className="solo-questions">
          {quiz?.questions?.map((q, i) => (
            <div key={q.id} className="question-card">
              <div className="question-header">
                <div className="question-num">{i + 1}</div>
                <p className="question-text">{q.questionText}</p>
              </div>

              {(q.questionType === "MCQ" ||
                q.questionType === "TRUE_FALSE") && (
                  <div className="options-list">
                    {q.options.map((opt, oi) => (
                      <button key={oi}
                        className={`option-item
                        ${answers[q.id] === opt ? "selected" : ""}`}
                        onClick={() => handleOptionClick(q.id, opt)}
                        disabled={submitted}>
                        <span style={{
                          color: "var(--text-muted)",
                          marginRight: 8
                        }}>
                          {String.fromCharCode(65 + oi)}.
                        </span>
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

              {q.questionType === "SHORT_ANSWER" && (
                <input className="input" type="text"
                  placeholder="Type your answer..."
                  value={answers[q.id] || ""}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  disabled={submitted} />
              )}

              {answers[q.id] != null && answers[q.id] !== "" && (
                <p className="answered-tag">✓ Answered</p>
              )}
            </div>
          ))}

          <button className="btn btn-primary btn-full btn-lg"
            style={{ marginBottom: 32 }}
            onClick={submit} disabled={submitted}>
            {submitted
              ? "Submitting..."
              : `Submit Quiz (${answered}/${quiz?.questions?.length})`}
          </button>
        </div>
      </div>
      {/* Exit confirmation modal */}
      {showExitModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}>
          <div
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              borderRadius: 20,
              padding: 32,
              maxWidth: 380,
              width: "100%",
              textAlign: "center",
            }}>

            <div style={{ fontSize: 44, marginBottom: 16 }}>⚠️</div>

            <h3 style={{
              fontSize: 20,
              fontWeight: 700,
              marginBottom: 8,
            }}>
              Leave Quiz?
            </h3>

            <p style={{
              fontSize: 14,
              color: "var(--text-secondary)",
              marginBottom: 28,
              lineHeight: 1.6,
            }}>
              Your progress will be lost and your answers
              will not be saved. Are you sure you want to leave?
            </p>

            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}>
              <button
                className="btn btn-primary btn-full"
                onClick={handleCancelExit}>
                Continue Quiz
              </button>
              <button
                className="btn btn-secondary btn-full"
                onClick={handleConfirmExit}>
                Leave Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}