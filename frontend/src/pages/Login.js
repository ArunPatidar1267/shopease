import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { API, useAuth, useToast } from "../context/AppContext";
import "./Auth.css";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.search.includes("session_expired")) {
      showToast("Session expired or database reset. Please login again.", "error");
    }
  }, [location, showToast]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post("/auth/login", form);
      login(data.user, data.token);
      showToast(`Welcome back, ${data.user.name}! 👋`, "success");
      navigate("/");
    } catch (err) {
      showToast(err.response?.data?.error || "Login failed", "error");
    }
    setLoading(false);
  };

  const demoLogin = async () => {
    setForm({ email: "demo@shopease.com", password: "demo1234" });
    setLoading(true);
    try {
      const { data } = await API.post("/auth/login", { email: "demo@shopease.com", password: "demo1234" });
      login(data.user, data.token);
      showToast("Logged in as Demo User! 🎉", "success");
      navigate("/");
    } catch {
      showToast("Demo login failed", "error");
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>⚡ ShopEase</h1>
          <h2>Welcome back</h2>
          <p>Sign in to your account</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>
        <button className="demo-btn" onClick={demoLogin} disabled={loading}>
          🚀 Try Demo Account
        </button>
        <p className="auth-switch">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
