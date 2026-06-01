import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore from "./store/authStore";

import LoginPage          from "./pages/LoginPage";
import RegisterPage       from "./pages/RegisterPage";
import OAuthCallbackPage  from "./pages/OAuthCallbackPage";
import HomePage           from "./pages/HomePage";
import AttemptSetupPage   from "./pages/AttemptSetupPage";
import SoloQuizPage       from "./pages/SoloQuizPage";
import SoloResultsPage    from "./pages/SoloResultsPage";
import HostSetupPage      from "./pages/HostSetupPage";
import HostLobbyPage      from "./pages/HostLobbyPage";
import HostDashboardPage  from "./pages/HostDashboardPage";
import ParticipantQuizPage from "./pages/ParticipantQuizPage";
import JoinPage           from "./pages/JoinPage";
import ProfilePage        from "./pages/ProfilePage";

function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Public */}
        <Route path="/login"            element={<LoginPage />} />
        <Route path="/register"         element={<RegisterPage />} />
        <Route path="/oauth2/callback"  element={<OAuthCallbackPage />} />

        {/* Protected */}
        <Route path="/" element={
          <ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/attempt" element={
          <ProtectedRoute><AttemptSetupPage /></ProtectedRoute>} />
        <Route path="/solo-quiz/:quizId" element={
          <ProtectedRoute><SoloQuizPage /></ProtectedRoute>} />
        <Route path="/solo-results/:attemptId" element={
          <ProtectedRoute><SoloResultsPage /></ProtectedRoute>} />
        <Route path="/host" element={
          <ProtectedRoute><HostSetupPage /></ProtectedRoute>} />
        <Route path="/host-lobby/:roomCode" element={
          <ProtectedRoute><HostLobbyPage /></ProtectedRoute>} />
        <Route path="/host-dashboard/:roomCode" element={
          <ProtectedRoute><HostDashboardPage /></ProtectedRoute>} />
        <Route path="/quiz/:roomCode" element={
          <ProtectedRoute><ParticipantQuizPage /></ProtectedRoute>} />
        <Route path="/join" element={
          <ProtectedRoute><JoinPage /></ProtectedRoute>} />
        <Route path="/profile" element={
          <ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}