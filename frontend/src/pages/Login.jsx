<<<<<<< HEAD
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
=======
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
<<<<<<< HEAD
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "technician") navigate("/technician-dashboard");
      else navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
=======
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'technician') navigate('/technician-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h2>Welcome back</h2>
        <p>Log in to manage your bookings.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
<<<<<<< HEAD
            {loading ? "Logging in…" : "Log in"}
=======
            {loading ? 'Logging in…' : 'Log in'}
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
<<<<<<< HEAD
        <p
          className="auth-switch"
          style={{ marginTop: 4, fontSize: "0.78rem" }}
        >
          Admin demo: admin@gmail.com / admin123
=======
        <p className="auth-switch" style={{ marginTop: 4, fontSize: '0.78rem' }}>
          Admin demo: admin@repairit.com / admin123
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
        </p>
      </div>
    </div>
  );
}
