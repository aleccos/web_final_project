// One item. Route /items/:id. Feature 2 Items (Selim).
//
// What shows under the item depends on who is looking:
//   - the person who posted it: Edit, Mark as returned, Delete,
//     plus the possible matches on a lost item (MatchList)
//     or the claims on a found item (ClaimList, Charbel)
//   - a logged-in visitor on an open found item: the claim form (ClaimForm, Charbel)
//   - a visitor who is not logged in: a link to log in and claim it
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { apiFetch } from '../api/client.js';
import ItemLabels from '../components/ItemLabels.jsx';
import ItemForm from '../components/ItemForm.jsx';
import MatchList from '../components/MatchList.jsx';
import ClaimForm from '../components/ClaimForm.jsx';
import ClaimList from '../components/ClaimList.jsx';
import { formatDate, photoSrc } from '../components/itemOptions.js';
import './ItemDetailPage.css';

export default function ItemDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: item, loading, error, reload } = useApi(`/api/items/${id}`);
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <p>Loading the item...</p>;
  if (error) {
    return (
      <section>
        <p className="item-detail-error" role="alert">{error}</p>
        <Link to="/">Back to all items</Link>
      </section>
    );
  }

  // The API replaced userId with { _id, name }. It is null if that account was deleted.
  const poster = item.userId;
  const isPoster = Boolean(user && poster && poster._id === user.id);
  const isFound = item.type === 'found';
  const isReturned = item.status === 'returned';

  // Called by ItemForm in edit mode. If this throws, ItemForm shows the message.
  async function handleSave(values) {
    await apiFetch(`/api/items/${id}`, { method: 'PATCH', body: JSON.stringify(values) });
    setEditing(false);
    reload();
  }

  async function handleMarkReturned() {
    if (!window.confirm('Mark this item as returned?')) return;
    setActionError('');
    setBusy(true);
    try {
      await apiFetch(`/api/items/${id}`, { method: 'PATCH', body: JSON.stringify({ status: 'returned' }) });
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    setActionError('');
    setBusy(true);
    try {
      await apiFetch(`/api/items/${id}`, { method: 'DELETE' });
      navigate('/dashboard');
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <section>
        <h1>Edit your post</h1>
        <ItemForm initialItem={item} onSubmit={handleSave} onCancel={() => setEditing(false)} />
      </section>
    );
  }

  return (
    <section className="item-detail">
      <Link to="/" className="item-detail-back">Back to all items</Link>

      <div className="item-detail-main">
        {item.photoUrl ? (
          <img className="item-detail-photo" src={photoSrc(item.photoUrl)} alt={item.title} />
        ) : (
          <div className="item-detail-photo item-detail-photo--empty">No photo</div>
        )}

        <div>
          <ItemLabels type={item.type} status={item.status} />
          <h1 className="item-detail-title">{item.title}</h1>
          {/* dl is a list of names and values */}
          <dl className="item-detail-facts">
            <dt>Category</dt>
            <dd>{item.category}</dd>
            <dt>Campus</dt>
            <dd>{item.campus}</dd>
            <dt>Place</dt>
            <dd>{item.location}</dd>
            <dt>{isFound ? 'Found on' : 'Lost on'}</dt>
            <dd>{formatDate(item.date)}</dd>
            <dt>Posted by</dt>
            <dd>{isPoster ? 'You' : poster ? poster.name : 'A former user'}</dd>
          </dl>
        </div>
      </div>

      {item.description && (
        <div className="item-detail-description">
          <h2>Description</h2>
          <p>{item.description}</p>
        </div>
      )}

      {/* The poster's buttons */}
      {isPoster && (
        <div className="item-detail-actions">
          {!isReturned && (
            <>
              <button type="button" className="item-detail-button--outline" onClick={() => setEditing(true)} disabled={busy}>
                Edit
              </button>
              <button type="button" onClick={handleMarkReturned} disabled={busy}>
                Mark as returned
              </button>
            </>
          )}
          <button type="button" className="item-detail-button--danger" onClick={handleDelete} disabled={busy}>
            Delete
          </button>
        </div>
      )}
      {actionError && <p className="item-detail-error" role="alert">{actionError}</p>}

      {/* Feature 3: possible matches, for the poster of a lost item that is not returned yet */}
      {isPoster && !isFound && !isReturned && <MatchList itemId={item._id} />}

      {/* Feature 4 Claims (Charbel).
          The poster of a found item sees the claims and approves or rejects them.
          onChange={reload}: approving sets the item to "claimed", so the page loads it again. */}
      {isPoster && isFound && <ClaimList itemId={item._id} onChange={reload} />}

      {/* Someone else, logged in, can claim a found item while it is still open */}
      {!isPoster && user && isFound && item.status === 'open' && <ClaimForm item={item} />}

      {isFound && !isReturned && !user && (
        <p className="item-detail-login">
          Is this yours? <Link to="/login">Log in to claim this item</Link>
        </p>
      )}
    </section>
  );
}
