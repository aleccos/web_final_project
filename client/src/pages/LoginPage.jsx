// The login form. Feature 1 Auth (Alex).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import './AuthPages.css';

// Checks the form before sending it. Returns an object like { email: 'Email is required' }.
function validate(form) {
  const errors = {};
  if (form.email.trim() === '') errors.email = 'Email is required';
  if (form.password === '') errors.password = 'Password is required';
  return errors;
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setServerError('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      // For example "Invalid email or password"
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <h1>Log in</h1>
      <p className="auth-intro">Welcome back. Log in with your USJ email.</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="email">USJ email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} autoComplete="current-password" />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        {serverError && <p className="form-error" role="alert">{serverError}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="auth-switch">
        No account yet? <Link to="/signup">Create an account</Link>
      </p>
    </section>
  );
}
