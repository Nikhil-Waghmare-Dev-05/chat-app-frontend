import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api';
import { useAuthStore } from '../store/authStore';
import { connectSocket } from '../api/socket';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email) e.email = 'Email is required';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password))
      e.password = 'Must include uppercase, lowercase, and a number';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleChange = (field) => (e) => {
    setForm((p) => ({ ...p, [field]: e.target.value }));
    setErrors((p) => ({ ...p, [field]: '' }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const res = await authApi.register(form);
      const { token, data } = res.data;
      setAuth(data.user, token);
      connectSocket();
      toast.success(`Welcome, ${data.user.name}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  const fields = [
    { id: 'name', label: 'Full name', type: 'text', placeholder: 'John Doe', auto: 'name' },
    { id: 'email', label: 'Email address', type: 'email', placeholder: 'you@example.com', auto: 'email' },
    { id: 'password', label: 'Password', type: 'password', placeholder: '••••••••', auto: 'new-password' },
    { id: 'confirmPassword', label: 'Confirm password', type: 'password', placeholder: '••••••••', auto: 'new-password' },
  ];

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card animate-scale-in">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
          </div>
          <h1 className="auth-brand">NexChat</h1>
        </div>
        <h2 className="auth-title">Create your account</h2>
        <p className="auth-subtitle">Join thousands of teams already using NexChat</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {fields.map(({ id, label, type, placeholder, auto }) => (
            <div className="input-group" key={id}>
              <label className="label" htmlFor={id}>{label}</label>
              <input
                id={id} type={type}
                className={`input ${errors[id] ? 'error' : ''}`}
                placeholder={placeholder}
                value={form[id]}
                autoComplete={auto}
                onChange={handleChange(id)}
              />
              {errors[id] && <p className="error-msg">{errors[id]}</p>}
            </div>
          ))}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <><span className="spinner" /> Creating account…</> : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
