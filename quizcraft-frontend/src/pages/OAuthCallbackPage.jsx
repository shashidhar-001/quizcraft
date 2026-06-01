import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { jwtDecode } from "jwt-decode";

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const decoded = jwtDecode(token);

      // Always clear old token first
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      const user = {
        name: decoded.name || decoded.sub,
        email: decoded.sub,
        role: decoded.role,
        avatarUrl: decoded.avatarUrl || null,
      };

      // Set new token
      setAuth(token, user);

      // Small delay to ensure state is set before navigation
      setTimeout(() => navigate("/"), 100);
    } catch (err) {
      console.error("Token decode failed:", err);
      navigate("/login");
    }
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-primary)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 16,
      color: "var(--text-primary)"
    }}>
      <span className="spinner"
        style={{ width: 36, height: 36, borderWidth: 3 }} />
      <p style={{ fontSize: 16, color: "var(--text-secondary)" }}>
        Signing you in...
      </p>
    </div>
  );
}