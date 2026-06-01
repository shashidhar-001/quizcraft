import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match"); return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters"); return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/register", {
        name: form.name, email: form.email, password: form.password,
      });
      setAuth(res.data.token, {
        name: res.data.name, email: res.data.email,
        role: res.data.role, avatarUrl: res.data.avatarUrl,
      });
      toast.success("Account created!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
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
          <p>Create your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="auth-form">
            {[
              { label: "Full Name",        name: "name",            type: "text",     ph: "Shashidhar" },
              { label: "Email",            name: "email",           type: "email",    ph: "you@example.com" },
              { label: "Password",         name: "password",        type: "password", ph: "Min 6 characters" },
              { label: "Confirm Password", name: "confirmPassword", type: "password", ph: "Repeat password" },
            ].map((f) => (
              <div className="form-group" key={f.name}>
                <label className="label">{f.label}</label>
                <input className="input" type={f.type} name={f.name}
                  value={form[f.name]} onChange={handleChange}
                  placeholder={f.ph} required />
              </div>
            ))}

            <button type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}>
              {loading
                ? <><span className="spinner" /> Creating account...</>
                : "Create Account"}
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
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}