// The "My claims" tab of the dashboard. Feature 6 Dashboard (Selim).
// The data comes from Charbel's GET /api/claims (feature 4), in the shape agreed in
// docs/wireframes/items-notes.md: [{ _id, status, createdAt, item: { _id, title, type, campus } }]
// It is its own component so the claims are only loaded when the tab is opened.
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { formatDate } from './itemOptions.js';
import './DashboardClaims.css';

export default function DashboardClaims() {
  const { data: claims, loading, error } = useApi('/api/claims');

  if (loading) return <p>Loading your claims...</p>;
  if (error) return <p className="dashboard-claims-error" role="alert">Your claims could not be loaded: {error}</p>;
  if (claims.length === 0) return <p className="dashboard-claims-empty">You have not claimed any item yet.</p>;

  return (
    <ul className="dashboard-claims">
      {claims.map((claim) => (
        <li key={claim._id} className="dashboard-claim">
          <span className="dashboard-claim-title">
            {claim.item ? <Link to={`/items/${claim.item._id}`}>{claim.item.title}</Link> : 'Item removed'}
            <small>Claimed on {formatDate(claim.createdAt)}</small>
          </span>
          <span className={`dashboard-claim-status dashboard-claim-status--${claim.status}`}>{claim.status}</span>
          {claim.status === 'approved' && <Link to={`/claims/${claim._id}`}>Open messages</Link>}
        </li>
      ))}
    </ul>
  );
}
