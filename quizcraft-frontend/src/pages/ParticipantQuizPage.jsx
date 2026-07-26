import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useQuizSocket from "../hooks/useQuizSocket";
import Leaderboard from "../components/Leaderboard";
import toast from "react-hot-toast";


export default function ParticipantQuizPage() {
  const answersRef = useRef({});
  const roomRef = useRef(null);
  const quizRef = useRef(null);
  const [roomStatus, setRoomStatus] = useState("WAITING");
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const [showExitModal, setShowExitModal] = useState(false);

  const [room, setRoom] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [loading, setLoading] = useState(true);

  const timerRef = useRef(null);
  const startRef = useRef(null);

  const { leaderboard, roomEvent } =
    useQuizSocket(room?.id, roomCode);

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (!roomEvent) return;
    if (roomEvent.eventType === "QUIZ_STARTED") {
      setRoomStatus("ACTIVE"); // now show the quiz
    }
    if (roomEvent.eventType === "QUIZ_FINISHED") {
      setShowLeaderboard(true);
    }
  }, [roomEvent]);

  useEffect(() => {
    // Only start timer when host starts the quiz
    if (!quiz || roomStatus !== "ACTIVE") return;

    setTimeLeft(quiz.timeLimit);
    startRef.current = Date.now();

    timerRef.current = setInterval(() => {
      setTimeLeft((p) => {
        if (p <= 1) {
          clearInterval(timerRef.current);
          submitQuiz();
          return 0;
        }
        return p - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [quiz, roomStatus]);

  //adding the effect to ask confiramtion to exit the quiz room
  useEffect(() => {
    if (submitted || showLeaderboard) return;

    window.history.pushState(null, "", window.location.href);

    const handlePop = () => {
      window.history.pushState(null, "", window.location.href);
      setShowExitModal(true);
    };

    window.addEventListener("popstate", handlePop);

    return () =>
      window.removeEventListener("popstate", handlePop);
  }, [submitted, showLeaderboard]);

  //to show that participant is removed from the quiz room
  useEffect(() => {
    if (!roomEvent) return;

    if (roomEvent.eventType === "QUIZ_STARTED") {
      setRoomStatus("ACTIVE");
    }

    if (roomEvent.eventType === "QUIZ_FINISHED") {
      setShowLeaderboard(true);
    }

    if (roomEvent.eventType === "PARTICIPANT_REMOVED") {
      const currentUser = JSON.parse(
        localStorage.getItem("user"));
      const removedName = roomEvent.data?.removedName;
      if (removedName === currentUser?.name) {
        toast.error(
          "You have been removed from the quiz by the host.",
          { duration: 5000 });
        navigate("/", { replace: true });
      }
    }
  }, [roomEvent]);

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

  const fetchData = async () => {
    try {
      const roomRes = await axios.get(`/api/room/${roomCode}`);
      setRoom(roomRes.data);
      roomRef.current = roomRes.data; // keep ref
      setRoomStatus(roomRes.data.status);
      const quizRes = await axios.get(
        `/api/quiz/${roomRes.data.quizId}`);
      setQuiz(quizRes.data);
      quizRef.current = quizRes.data; // keep ref for quiz too
    } catch {
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  // If already selected, deselect. Otherwise select.
  const handleOptionClick = (qId, opt) => {
    if (submitted) return;
    setAnswer(qId, answers[qId] === opt ? null : opt);
  };


  const submitQuiz = async () => {
    if (submitted) return;

    const currentRoom = roomRef.current;
    const currentQuiz = quizRef.current;

    if (!currentRoom || !currentQuiz) {
      toast.error("Quiz not loaded yet, try again");
      return;
    }

    setSubmitted(true);
    clearInterval(timerRef.current);

    const timeTaken = Math.floor(
      (Date.now() - startRef.current) / 1000);

    const answerList = currentQuiz.questions.map((q) => ({
      questionId: q.id,
      selectedAnswer: answersRef.current[q.id] || "",
    }));

    try {
      await axios.post("/api/attempt/submit", {
        roomId: currentRoom.id,
        timeTaken,
        answers: answerList,
      });
      setShowLeaderboard(true);
    } catch (err) {
      const msg = err.response?.data?.message
        || err.response?.data
        || "Submit failed, please try again";
      toast.error(String(msg));
      setSubmitted(false);
    }
  };

  const fmt = (s) => s === null ? "--:--"
    : `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const timerClass = timeLeft <= 10 ? "red"
    : timeLeft <= 30 ? "yellow" : "green";

  const answered = Object.keys(answers).length;

  if (loading) return (
    <div className="page" style={{
      display: "flex",
      alignItems: "center", justifyContent: "center",
      color: "var(--text-muted)", fontSize: 18
    }}>
      Loading quiz...
    </div>
  );

  // Waiting for host to start
  if (roomStatus === "WAITING") return (
    <div className="page" style={{
      display: "flex",
      alignItems: "center", justifyContent: "center",
      flexDirection: "column", gap: 16,
      color: "var(--text-primary)"
    }}>
      <div className="navbar-logo" style={{ fontSize: 28 }}>
        Quiz<span style={{ color: "var(--indigo)" }}>Craft</span>
      </div>
      <h2 style={{ fontSize: 22, fontWeight: 700 }}>
        {room?.quizTitle}
      </h2>
      <p style={{ color: "var(--text-secondary)" }}>
        Waiting for the host to start the quiz...
      </p>
      <span className="spinner"
        style={{ width: 32, height: 32, borderWidth: 3 }} />
      <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
        Room: <strong>{roomCode}</strong>
      </p>
    </div>
  );

  /* ── Post-submit: show leaderboard ── */
  if (showLeaderboard) return (
    <div className="page">
      <nav className="navbar">
        <div className="navbar-logo">Quiz<span>Craft</span></div>
        <button className="btn btn-ghost btn-sm"
          onClick={() => navigate("/")}>← Home</button>
      </nav>
      <div className="content-sm" style={{ paddingTop: 40 }}>
        <h2 style={{
          fontSize: 24, fontWeight: 700,
          marginBottom: 4, textAlign: "center"
        }}>
          🏆 Final Leaderboard
        </h2>
        <p style={{
          textAlign: "center", color: "var(--text-secondary)",
          fontSize: 14, marginBottom: 24
        }}>
          {room?.quizTitle}
        </p>
        <div className="leaderboard-card">
          <Leaderboard entries={leaderboard} />
          {leaderboard.length === 0 && (
            <p style={{
              color: "var(--text-muted)", textAlign: "center",
              padding: "20px 0", fontSize: 14
            }}>
              Waiting for final results...
            </p>
          )}
        </div>
        <button className="btn btn-primary btn-full btn-lg"
          style={{ marginTop: 20 }}
          onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    </div>
  );

  /* ── Quiz in progress ── */
  return (
    <div className="participant-layout">

      {/* Left sidebar */}
      <div className="participant-sidebar">
        <div>
          <p style={{
            fontSize: 11, textTransform: "uppercase",
            letterSpacing: "0.08em", color: "var(--text-muted)",
            marginBottom: 10
          }}>
            Quiz Info
          </p>
          <p style={{
            fontWeight: 600, fontSize: 14,
            marginBottom: 4
          }}>{quiz?.title}</p>
          <p style={{
            fontSize: 12, color: "var(--text-secondary)",
            marginBottom: 12
          }}>{quiz?.topic}</p>

          <div style={{
            display: "flex", flexDirection: "column",
            gap: 6, marginBottom: 16
          }}>
            {[
              { label: "Difficulty", val: quiz?.difficulty },
              { label: "Questions", val: quiz?.questions?.length },
              { label: "Answered", val: `${answered}/${quiz?.questions?.length}` },
            ].map((r) => (
              <div key={r.label} style={{
                display: "flex",
                justifyContent: "space-between", fontSize: 12
              }}>
                <span style={{ color: "var(--text-muted)" }}>
                  {r.label}
                </span>
                <span style={{ fontWeight: 500 }}>{r.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Question dots */}
        <div>
          <p style={{
            fontSize: 11, textTransform: "uppercase",
            letterSpacing: "0.08em", color: "var(--text-muted)",
            marginBottom: 10
          }}>
            Progress
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {quiz?.questions?.map((q, i) => (
              <div key={q.id}
                style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: answers[q.id]
                    ? "var(--indigo)" : "var(--bg-card)",
                  border: `1px solid ${answers[q.id]
                    ? "var(--indigo)" : "var(--border)"}`,
                  display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 11,
                  color: answers[q.id]
                    ? "white" : "var(--text-muted)"
                }}>
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Note about leaderboard */}
        <div style={{
          background: "rgba(99,102,241,0.08)",
          border: "1px solid rgba(99,102,241,0.2)",
          borderRadius: "var(--radius)", padding: "10px 12px",
          fontSize: 12, color: "var(--text-secondary)",
          marginTop: "auto"
        }}>
          🏆 Leaderboard will be visible after the quiz ends
        </div>
      </div>

      {/* Main area */}
      <div className="participant-main">
        <div className="solo-topbar">
          <p style={{ fontWeight: 600, fontSize: 15 }}>{quiz?.title}</p>
          <div className={`timer ${timerClass}`}>{fmt(timeLeft)}</div>
          <button className="btn btn-primary"
            onClick={submitQuiz} disabled={submitted}>
            {submitted ? "Submitted ✓" : "Submit"}
          </button>
        </div>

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
                        className={`option-item ${answers[q.id] === opt
                          ? "selected" : ""}`}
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

              {answers[q.id] && (
                <p className="answered-tag">✓ Answered</p>
              )}
            </div>
          ))}

          <button className="btn btn-primary btn-full btn-lg"
            style={{ marginBottom: 32 }}
            onClick={submitQuiz} disabled={submitted}>
            {submitted ? "Submitted ✓"
              : `Submit (${answered}/${quiz?.questions?.length})`}
          </button>
        </div>
      </div>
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
          }}
        >
          <div
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              borderRadius: 20,
              padding: 32,
              maxWidth: 380,
              width: "100%",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 44, marginBottom: 16 }}>⚠️</div>

            <h3
              style={{
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              Leave Quiz?
            </h3>

            <p
              style={{
                fontSize: 14,
                color: "var(--text-secondary)",
                marginBottom: 28,
                lineHeight: 1.6,
              }}
            >
              You are currently in a live quiz room.
              Leaving now means your answers will not be
              submitted. Are you sure?
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <button
                className="btn btn-primary btn-full"
                onClick={handleCancelExit}
              >
                Stay in Quiz
              </button>

              <button
                className="btn btn-secondary btn-full"
                onClick={handleConfirmExit}
              >
                Leave Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}