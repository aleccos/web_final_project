// The box to write a message on the claim page.
// Feature 5 Messages (Charbel).
//   <MessageForm claimId={claim._id} onSent={reload} />
// onSent is called after the message is saved, so the page reloads the list (no live chat).
import { useState } from 'react';
import { apiFetch } from '../api/client.js';
import './MessageForm.css';

// Checks the form before sending it. Returns an object like { text: 'Please write a message' }.
function validate(form) {
  const errors = {};
  if (form.text.trim() === '') errors.text = 'Please write a message';
  if (form.text.length > 1000) errors.text = 'Please keep your message under 1000 characters';
  return errors;
}

export default function MessageForm({ claimId, onSent }) {
  const [form, setForm] = useState({ text: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      await apiFetch(`/api/messages/${claimId}`, {
        method: 'POST',
        body: JSON.stringify({ text: form.text }),
      });
      // Empty the box and tell the page to reload the messages
      setForm({ text: '' });
      onSent();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="message-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="text">Your message</label>
        <textarea id="text" name="text" rows="3" value={form.text} onChange={handleChange} />
        {errors.text && <p className="field-error">{errors.text}</p>}
      </div>

      {serverError && <p className="form-error" role="alert">{serverError}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}
