// Admin panel for campus security staff: see every post and remove spam. Route /admin.
// Feature 7 Admin panel (Alex). Uses GET and DELETE /api/admin/items.
// The server checks the admin role itself (requireAdmin): hiding this page is only for comfort.
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { apiFetch } from '../api/client.js';
import ItemLabels from '../components/ItemLabels.jsx';
import { formatDate } from '../components/itemOptions.js';
import './AdminPage.css';

// The choices of the status filter. '' means every status.
const STATUS_FILTERS = ['', 'open', 'claimed', 'returned'];

export default function AdminPage() {
  const { user } = useAuth();

  // Nobody logged in: go to the login page instead
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Logged in, but not staff
  if (user.role !== 'admin') {
    return (
      <section className="admin-page">
        <h1>Admin panel</h1>
        <p className="admin-muted">Only campus security staff can see this page.</p>
      </section>
    );
  }

  // The list is its own component, so it only asks the API when the user is an admin
  return <AdminItemList />;
}

function AdminItemList() {
  const { data, loading, error, reload } = useApi('/api/admin/items');
  const [status, setStatus] = useState('');
  const [actionError, setActionError] = useState('');
  // The id of the item being deleted, to disable its button meanwhile
  const [deletingId, setDeletingId] = useState('');

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    setActionError('');
    setDeletingId(item._id);
    try {
      await apiFetch(`/api/admin/items/${item._id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setDeletingId('');
    }
  }

  function renderList() {
    if (loading) return <p>Loading all posts...</p>;
    if (error) return <p className="admin-error" role="alert">{error}</p>;
    if (data.length === 0) return <p className="admin-muted">Nobody has posted an item yet.</p>;

    // The filter is applied here in the browser: the list is already loaded
    const shown = status === '' ? data : data.filter((item) => item.status === status);

    return (
      <>
        <p className="admin-muted">
          Showing {shown.length} of {data.length} posts, newest first
        </p>

        {/* On phones each post is a card; on a laptop the same list looks like a table */}
        <ul className="admin-items">
          <li className="admin-item admin-item--header" aria-hidden="true">
            <span>Item</span>
            <span>Posted by</span>
            <span>Campus</span>
            <span>Status</span>
            <span />
          </li>
          {shown.map((item) => (
            <li key={item._id} className="admin-item">
              <span className="admin-item-title">
                <Link to={`/items/${item._id}`}>{item.title}</Link>
                <small>Posted on {formatDate(item.createdAt)}</small>
              </span>
              {/* userId is { name, email } here, thanks to populate on the server.
                  It is null if the poster's account was deleted. */}
              <span className="admin-item-poster">
                {item.userId ? (
                  <>
                    {item.userId.name}
                    <small>{item.userId.email}</small>
                  </>
                ) : (
                  <small>Deleted account</small>
                )}
              </span>
              <span className="admin-item-campus">{item.campus}</span>
              <span>
                <ItemLabels type={item.type} status={item.status} />
              </span>
              <span className="admin-item-action">
                <button type="button" onClick={() => handleDelete(item)} disabled={deletingId === item._id}>
                  {deletingId === item._id ? 'Deleting...' : 'Delete'}
                </button>
              </span>
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <section className="admin-page">
      <h1>Admin panel</h1>
      <p className="admin-muted">Every post on FindIt USJ, returned ones included. Delete spam, fake or offensive posts.</p>

      <div className="admin-filter">
        <label htmlFor="admin-status">Status</label>
        <select id="admin-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_FILTERS.map((value) => (
            <option key={value} value={value}>
              {value === '' ? 'All statuses' : value}
            </option>
          ))}
        </select>
      </div>

      {actionError && <p className="admin-error" role="alert">{actionError}</p>}
      {renderList()}
    </section>
  );
}
