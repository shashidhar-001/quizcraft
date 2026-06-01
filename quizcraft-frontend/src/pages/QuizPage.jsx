import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useQuizSocket from "../hooks/useQuizSocket";
import Leaderboard from "../components/Leaderboard";
import toast from "react-hot-toast";

export default function QuizPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const { leaderboard } = useQuizSocket(room?.id, roomCode);

  useEffect(() => { fetchRoomAndQuiz(); }, []);

  useEffect(() => {
    if (!quiz) return;
    setTimeLeft(quiz.timeLimit);
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          submitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz]);

  const fetchRoomAndQuiz = async () => {
    try {
      const roomRes = await axios.get(`/api/room/${roomCode}`);
      setRoom(roomRes.data);
      const quizRes = await axios.get(`/api/quiz/${roomRes.data.quizId}`);
      setQuiz(quizRes.data);
    } catch {
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = async () => {
    if (submitted) return;
    setSubmitted(true);
    clearInterval(timerRef.current);

    const timeTaken = Math.floor(
      (Date.now() - startTimeRef.current) / 1000);

    const answerList = quiz.questions.map((q) => ({
      questionId: q.id,
      selectedAnswer: answers[q.id] || "",
    }));

    try {
      const res = await axios.post("/api/attempt/submit", {
        roomId: room.id, timeTaken, answers: answerList,
      });
      navigate(`/results/${res.data.attemptId}`);
    } catch (err) {
      toast.error("Submit failed");
      setSubmitted(false);
    }
  };

  const formatTime = (s) => {
    if (s === null) return "--:--";
    return `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;
  };

  const timerClass = () => {
    if (timeLeft === null) return "";
    if (timeLeft <= 10) return "red";
    if (timeLeft <= 30) return "yellow";
    return "green";
  };

  const answered = Object.keys(answers).length;
  const total = quiz?.questions?.length || 0;

  if (loading) return (
    <div className="page" style={{ display: "flex", alignItems: "center",
      justifyContent: "center", fontSize: 18, color: "var(--text-muted)" }}>
      Loading quiz...
    </div>
  );

  return (
    <div className="page">

      {/* Top bar */}
      <div className="quiz-topbar">
        <div>
          <p style={{ fontWeight: 600, fontSize: 15 }}>{quiz?.title}</p>
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {answered}/{total} answered
          </p>
        </div>
        <div className={`timer ${timerClass()}`}>
          {formatTime(timeLeft)}
        </div>
        <button className="btn btn-primary"
          onClick={submitQuiz} disabled={submitted}>
          {submitted ? "Submitting..." : "Submit Quiz"}
        </button>
      </div>

      {/* Body */}
      <div className="content-lg" style={{ paddingTop: 24 }}>
        <div className="quiz-layout">

          {/* Questions */}
          <div className="quiz-questions">
            {quiz?.questions?.map((q, i) => (
              <QuestionCard key={q.id} question={q} index={i}
                selected={answers[q.id]}
                onSelect={(qId, ans) =>
                  !submitted && setAnswers((p) => ({ ...p, [qId]: ans }))}
                disabled={submitted} />
            ))}

            <button className="btn btn-primary btn-full btn-lg"
              style={{ marginBottom: 32 }}
              onClick={submitQuiz} disabled={submitted}>
              {submitted
                ? "Submitting..."
                : `Submit Quiz (${answered}/${total} answered)`}
            </button>
          </div>

          {/* Leaderboard sidebar */}
          <div className="quiz-sidebar">
            <div className="leaderboard-card">
              <p className="leaderboard-title">Live Leaderboard</p>
              <Leaderboard entries={leaderboard} />
              {leaderboard.length === 0 && (
                <p style={{ color: "var(--text-muted)", fontSize: 13,
                  textAlign: "center", padding: "16px 0" }}>
                  Waiting for submissions...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ question, index, selected, onSelect, disabled }) {
  return (
    <div className="question-card">
      <div className="question-header">
        <div className="question-num">{index + 1}</div>
        <p className="question-text">{question.questionText}</p>
      </div>

      {(question.questionType === "MCQ" ||
        question.questionType === "TRUE_FALSE") && (
        <div className="options-list">
          {question.options.map((opt, i) => (
            <button key={i}
              className={`option-item ${selected === opt ? "selected" : ""}`}
              onClick={() => onSelect(question.id, opt)}
              disabled={disabled}>
              <span style={{ color: "var(--text-muted)", marginRight: 8 }}>
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      )}

      {question.questionType === "SHORT_ANSWER" && (
        <input className="input" type="text"
          placeholder="Type your answer here..."
          value={selected || ""}
          onChange={(e) => onSelect(question.id, e.target.value)}
          disabled={disabled} />
      )}

      {selected && (
        <p className="answered-tag">✓ Answered</p>
      )}
    </div>
  );
}