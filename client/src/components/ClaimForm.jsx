// The form where someone says a found item is theirs, by answering the finder's question.
// Feature 4 Claims (Charbel).
// Shown on the item page (Selim) to a logged-in user who did not post the item:
//   <ClaimForm item={item} />
import { useState } from 'react';
import { apiFetch } from '../api/client.js';
import './ClaimForm.css';

// Checks the form before sending it. Returns an object like { answer: 'Please write an answer' }.
function validate(form) {
  const errors = {};
  if (form.answer.trim() === '') errors.answer = 'Please write an answer';
  if (form.answer.length > 500) errors.answer = 'Please keep your answer under 500 characters';
  return errors;
}

export default function ClaimForm({ item }) {
  const [form, setForm] = useState({ answer: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // true once the claim is saved: the form is replaced by a short message
  const [sent, setSent] = useState(false);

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
      // The server finds who is claiming from the login token
      await apiFetch('/api/claims', {
        method: 'POST',
        body: JSON.stringify({ itemId: item._id, answer: form.answer }),
      });
      setSent(true);
    } catch (err) {
      // For example "You already claimed this item"
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <section className="claim-form">
        <p className="claim-form-sent" role="status">
          Your claim was sent. The finder will approve or reject it.
        </p>
      </section>
    );
  }

  return (
    <section className="claim-form">
      <h2>Is this yours?</h2>
      <p className="claim-form-help">Answer the finder&apos;s question to send a claim.</p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          {/* The finder's question is the label of the answer box */}
          <label htmlFor="answer">{item.verifyQuestion}</label>
          <textarea id="answer" name="answer" rows="3" value={form.answer} onChange={handleChange} />
          {errors.answer && <p className="field-error">{errors.answer}</p>}
        </div>

        {serverError && <p className="form-error" role="alert">{serverError}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send my claim'}
        </button>
      </form>
    </section>
  );
}
