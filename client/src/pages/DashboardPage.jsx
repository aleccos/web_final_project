// My dashboard: my posts and my claims. Route /dashboard.
// Feature 6 Dashboard (Selim). Logged-in users only.
// "My posts" comes from GET /api/items/mine (Selim),
// "My claims" from GET /api/claims (Charbel, feature 4), shown by DashboardClaims.
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { apiFetch } from '../api/client.js';
import ItemLabels from '../components/ItemLabels.jsx';
import DashboardClaims from '../components/DashboardClaims.jsx';
import { formatDate } from '../components/itemOptions.js';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();

  // Nobody logged in: go to the login page instead
  if (!user) {
    return <Navigate to="/login" />;
  }

  // The dashboard is its own component, so it only asks the API when someone is logged in
  // (otherwise /api/items/mine answers 401 and leaves an error in the console)
  return <Dashboard />;
}

function Dashboard() {
  const [tab, setTab] = useState('posts');
  const [showReturned, setShowReturned] = useState(true);
  const [actionError, setActionError] = useState('');
  const posts = useApi('/api/items/mine');

  async function handleMarkReturned(item) {
    if (!window.confirm(`Mark "${item.title}" as returned?`)) return;
    setActionError('');
    try {
      await apiFetch(`/api/items/${item._id}`, { method: 'PATCH', body: JSON.stringify({ status: 'returned' }) });
      posts.reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  function renderPosts() {
    if (posts.loading) return <p>Loading your posts...</p>;
    if (posts.error) return <p className="dashboard-error" role="alert">{posts.error}</p>;
    if (posts.data.length === 0) {
      return (
        <div className="dashboard-empty">
          <p>You have not posted any item yet.</p>
          <Link to="/items/new" className="dashboard-button-link">Post an item</Link>
        </div>
      );
    }

    // Counts worked out from the list (not stored), for the line at the top
    const count = (status) => posts.data.filter((item) => item.status === status).length;
    const shown = showReturned ? posts.data : posts.data.filter((item) => item.status !== 'returned');

    return (
      <>
        <p className="dashboard-summary">
          {count('open')} open, {count('claimed')} claimed, {count('returned')} returned
        </p>
        {actionError && <p className="dashboard-error" role="alert">{actionError}</p>}

        {/* On phones each post is a card; on a laptop the same list looks like a table */}
        <ul className="dashboard-posts">
          <li className="dashboard-post dashboard-post--header" aria-hidden="true">
            <span>Item</span>
            <span>Type</span>
            <span>Campus</span>
            <span>Status</span>
            <span />
          </li>
          {shown.map((item) => (
            <li key={item._id} className={item.status === 'returned' ? 'dashboard-post is-returned' : 'dashboard-post'}>
              <span className="dashboard-post-title">
                <Link to={`/items/${item._id}`}>{item.title}</Link>
                <small>{item.type === 'found' ? 'Found' : 'Lost'} on {formatDate(item.date)}</small>
              </span>
              <span className="dashboard-post-type">{item.type === 'found' ? 'Found' : 'Lost'}</span>
              <span className="dashboard-post-campus">{item.campus}</span>
              <span className="dashboard-post-status">
                <ItemLabels type={item.type} status={item.status} showType={false} />
              </span>
              <span className="dashboard-post-action">
                {item.status === 'returned' ? (
                  <small>Nothing to do</small>
                ) : (
                  <button type="button" onClick={() => handleMarkReturned(item)}>Mark as returned</button>
                )}
              </span>
            </li>
          ))}
        </ul>

        <label className="dashboard-checkbox">
          <input type="checkbox" checked={showReturned} onChange={(e) => setShowReturned(e.target.checked)} />
          Show returned posts
        </label>
      </>
    );
  }

  return (
    <section>
      <h1>My dashboard</h1>

      {/* Two tabs. The chosen one is kept in state. */}
      <div className="dashboard-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'posts'} className={tab === 'posts' ? 'dashboard-tab is-active' : 'dashboard-tab'} onClick={() => setTab('posts')}>
          My posts{posts.data ? ` (${posts.data.length})` : ''}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'claims'} className={tab === 'claims' ? 'dashboard-tab is-active' : 'dashboard-tab'} onClick={() => setTab('claims')}>
          My claims
        </button>
      </div>

      {tab === 'posts' ? renderPosts() : <DashboardClaims />}
    </section>
  );
}
