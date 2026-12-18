import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. The server may be waking up, please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your tasks">
      {error && <p className="error">{error}</p>}
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" placeholder="Your password" value={form.password} onChange={onChange} required />
        </label>
        <button disabled={submitting}>{submitting ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="auth-switch">
        Don't have an account? <Link to="/register">Create one</Link>
      </p>
    </AuthLayout>
  );
}