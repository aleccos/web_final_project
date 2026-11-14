// The signup form. Feature 1 Auth (Alex).
// The server checks everything again: these checks only give a quick message.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import './AuthPages.css';

const USJ_DOMAIN = '@net.usj.edu.lb';

// Checks the form before sending it. Returns an object like { email: 'Email is required' }.
function validate(form) {
  const errors = {};
  if (form.name.trim() === '') errors.name = 'Name is required';

  const email = form.email.trim().toLowerCase();
  if (email === '') {
    errors.email = 'Email is required';
  } else if (!email.endsWith(USJ_DOMAIN)) {
    errors.email = `Use your USJ email (ending with ${USJ_DOMAIN})`;
  }

  if (form.password.length < 8) errors.password = 'Password must be at least 8 characters';
  return errors;
}

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      const data = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      // The API logs the new account in straight away
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      // For example "An account with this email already exists"
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <h1>Create an account</h1>
      <p className="auth-intro">Only USJ students and staff can join, so every post comes from campus.</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" type="text" value={form.name} onChange={handleChange} autoComplete="name" />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="email">USJ email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" placeholder={`firstname.lastname${USJ_DOMAIN}`} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="password">Password (at least 8 characters)</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        {serverError && <p className="form-error" role="alert">{serverError}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating your account...' : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
