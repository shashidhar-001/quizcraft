import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/login", form);
      setAuth(res.data.token, {
        name: res.data.name,
        email: res.data.email,
        role: res.data.role,
        avatarUrl: res.data.avatarUrl,
      });
      toast.success(`Welcome back, ${res.data.name}!`);
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    window.location.href =
      "http://localhost:8080/oauth2/authorization/google";
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-box">

        <div className="auth-logo">
          <h1>Quiz<span>Craft</span></h1>
          <p>Sign in to your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input" type="email" name="email"
                value={form.email} onChange={handleChange}
                placeholder="you@example.com" required />
            </div>

            <div className="form-group">
              <label className="label">Password</label>
              <input className="input" type="password" name="password"
                value={form.password} onChange={handleChange}
                placeholder="••••••••" required />
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg"
              disabled={loading}>
              {loading
                ? <><span className="spinner" /> Signing in...</>
                : "Sign In"}
            </button>
          </form>

          <div className="divider">
            <div className="divider-line" />
            <span>or</span>
            <div className="divider-line" />
          </div>

          <button onClick={handleGoogle}
            className="btn btn-white btn-full">
            <img src="https://www.google.com/favicon.ico"
              alt="G" width={18} />
            Continue with Google
          </button>

          <p className="auth-footer">
            Don't have an account?{" "}
            <Link to="/register">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}