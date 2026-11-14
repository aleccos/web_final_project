// The form to post an item, or to edit one. Feature 2 Items (Selim).
//
// New item:   <ItemForm onSubmit={...} />
// Edit item:  <ItemForm initialItem={item} onSubmit={...} onCancel={...} />
//
// When the form is correct, it uploads the photo (if one was chosen),
// then calls onSubmit(values) with photoUrl set. The page decides where to send them.
import { useState, useEffect } from 'react';
import ItemCard from './ItemCard.jsx';
import { apiFetch } from '../api/client.js';
import { CATEGORIES, CAMPUSES, todayText } from './itemOptions.js';
import './ItemForm.css';

// Same limits as the server (server/routes/uploads.js)
const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EMPTY_FORM = {
  type: 'found',
  title: '',
  category: '',
  campus: '',
  location: '',
  date: '',
  description: '',
  verifyQuestion: '',
  photoUrl: '',
};

// A saved item from the API, turned into form values
function itemToForm(item) {
  return {
    type: item.type,
    title: item.title,
    category: item.category,
    campus: item.campus,
    location: item.location,
    // "2026-11-12T00:00:00.000Z" -> "2026-11-12", the format of a date input
    date: item.date.slice(0, 10),
    description: item.description || '',
    verifyQuestion: item.verifyQuestion || '',
    photoUrl: item.photoUrl || '',
  };
}

// Checks the form before sending it. Returns an object like { title: 'Please write a title' }.
function validate(form, photoFile) {
  const errors = {};
  if (form.title.trim() === '') errors.title = 'Please write a title';
  if (form.category === '') errors.category = 'Please choose a category';
  if (form.campus === '') errors.campus = 'Please choose a campus';
  if (form.location.trim() === '') {
    errors.location = form.type === 'found' ? 'Please write where you found it' : 'Please write where you lost it';
  }
  if (form.date === '') {
    errors.date = 'Please choose a date';
  } else if (form.date > todayText()) {
    // Dates written "YYYY-MM-DD" can be compared as text
    errors.date = 'The date cannot be in the future';
  }

  if (photoFile && !PHOTO_TYPES.includes(photoFile.type)) {
    errors.photo = 'Choose a JPG, PNG or WebP image';
  } else if (photoFile && photoFile.size > MAX_PHOTO_SIZE) {
    errors.photo = 'The photo is larger than 2 MB';
  } else if (form.type === 'found' && !photoFile && form.photoUrl === '') {
    errors.photo = 'A found item needs a photo';
  }

  if (form.type === 'found' && form.verifyQuestion.trim() === '') {
    errors.verifyQuestion = 'Write a question only the owner can answer';
  }
  return errors;
}

export default function ItemForm({ initialItem, onSubmit, onCancel }) {
  const editing = Boolean(initialItem);
  const [form, setForm] = useState(() => (initialItem ? itemToForm(initialItem) : EMPTY_FORM));
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Show the chosen photo before it is uploaded. createObjectURL gives the file a
  // temporary address; revokeObjectURL frees it when the photo changes or the form closes.
  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(photoFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  // One handler for every text field, dropdown and the lost / found choice
  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handlePhotoChange(e) {
    // files[0] is the chosen file, or undefined when the choice was cancelled
    setPhotoFile(e.target.files[0] || null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newErrors = validate(form, photoFile);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setServerError('');
    setSubmitting(true);
    try {
      let photoUrl = form.photoUrl;

      // 1. Upload the new photo first. A photo is sent as FormData, not JSON.
      if (photoFile) {
        const formData = new FormData();
        formData.append('photo', photoFile);
        const uploaded = await apiFetch('/api/uploads', { method: 'POST', body: formData });
        photoUrl = uploaded.url;
      }

      // 2. Then the page sends the item, with the photo's address
      await onSubmit({
        ...form,
        photoUrl,
        verifyQuestion: form.type === 'found' ? form.verifyQuestion : '',
      });
    } catch (err) {
      // For example "The photo is larger than 2 MB". The form keeps its values.
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const isFound = form.type === 'found';
  const submitLabel = editing ? 'Save changes' : `Post this ${form.type} item`;

  // What the card in the preview shows while the user types
  const previewItem = {
    type: form.type,
    status: 'open',
    title: form.title || 'Title of your post',
    category: form.category || 'Category',
    campus: form.campus || 'Campus',
    date: form.date,
    photoUrl: previewUrl || form.photoUrl,
  };

  return (
    <div className="item-form-layout">
      <form className="item-form" onSubmit={handleSubmit} noValidate>
        {/* Lost or found: only when posting, an item cannot change type later */}
        {!editing && (
          <fieldset className="item-form-type">
            <legend>What happened?</legend>
            <div className="item-form-type-options">
              <label className={!isFound ? 'is-active' : ''}>
                <input type="radio" name="type" value="lost" checked={!isFound} onChange={handleChange} />
                I lost something
              </label>
              <label className={isFound ? 'is-active' : ''}>
                <input type="radio" name="type" value="found" checked={isFound} onChange={handleChange} />
                I found something
              </label>
            </div>
          </fieldset>
        )}

        <div className="item-form-field">
          <label htmlFor="item-title">Title</label>
          <input id="item-title" name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="For example: USJ student card" />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="item-form-row">
          <div className="item-form-field">
            <label htmlFor="item-category">Category</label>
            <select id="item-category" name="category" value={form.category} onChange={handleChange}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </div>
          <div className="item-form-field">
            <label htmlFor="item-campus">Campus</label>
            <select id="item-campus" name="campus" value={form.campus} onChange={handleChange}>
              <option value="">Choose a campus</option>
              {CAMPUSES.map((campus) => (
                <option key={campus} value={campus}>{campus}</option>
              ))}
            </select>
            {errors.campus && <p className="field-error">{errors.campus}</p>}
          </div>
        </div>

        <div className="item-form-field">
          <label htmlFor="item-location">Where exactly?</label>
          <input id="item-location" name="location" value={form.location} onChange={handleChange} maxLength={150} placeholder="Faculty, building, room" />
          {errors.location && <p className="field-error">{errors.location}</p>}
        </div>

        <div className="item-form-row">
          <div className="item-form-field">
            <label htmlFor="item-date">{isFound ? 'Date found' : 'Date lost'}</label>
            <input id="item-date" name="date" type="date" value={form.date} max={todayText()} onChange={handleChange} />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>
          <div className="item-form-field">
            <label htmlFor="item-photo">{isFound ? 'Photo' : 'Photo (optional)'}</label>
            <input id="item-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} />
            <p className="item-form-hint">
              {form.photoUrl ? 'Choose a new photo to replace the current one. ' : ''}JPG, PNG or WebP, 2 MB at most.
            </p>
            {errors.photo && <p className="field-error">{errors.photo}</p>}
          </div>
        </div>

        <div className="item-form-field">
          <label htmlFor="item-description">Description (optional)</label>
          <textarea id="item-description" name="description" rows="3" value={form.description} onChange={handleChange} maxLength={1000} placeholder="Color, brand, anything that helps" />
        </div>

        {/* Only found items have a question */}
        {isFound && (
          <div className="item-form-field">
            <label htmlFor="item-question">Question for the owner</label>
            <input id="item-question" name="verifyQuestion" value={form.verifyQuestion} onChange={handleChange} maxLength={200} placeholder="For example: What is the student's major?" />
            <p className="item-form-hint">Ask something only the owner knows and the photo does not show.</p>
            {errors.verifyQuestion && <p className="field-error">{errors.verifyQuestion}</p>}
          </div>
        )}

        {serverError && <p className="item-form-error" role="alert">{serverError}</p>}

        <div className="item-form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </button>
          {onCancel && (
            <button type="button" className="item-form-cancel" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Live preview, only on bigger screens (see ItemForm.css) */}
      <aside className="item-form-preview" aria-hidden="true">
        <p className="item-form-preview-title">How your post will look</p>
        <ItemCard item={previewItem} />
        <p className="item-form-hint">Changes while you type.</p>
      </aside>
    </div>
  );
}
