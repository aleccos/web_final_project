// The claims on one item, with Approve and Reject buttons for the finder.
// Feature 4 Claims (Charbel).
// Shown on the item page (Selim) only to the person who posted the item:
//   <ClaimList itemId={item._id} onChange={reload} />
// onChange is optional: it lets the item page reload, because approving a claim
// changes the item's status to "claimed".
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import './ClaimList.css';

// The words shown on each status label
const STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

// "2026-11-11T09:30:00.000Z" becomes "11 November 2026"
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function ClaimList({ itemId, onChange }) {
  const { data: claims, loading, error, reload } = useApi(`/api/claims?itemId=${itemId}`);
  const [actionError, setActionError] = useState('');
  // The id of the claim being approved or rejected, so its buttons can be disabled
  const [busyId, setBusyId] = useState(null);

  // status is 'approved' or 'rejected'
  async function handleDecision(claimId, status) {
    setActionError('');
    setBusyId(claimId);
    try {
      await apiFetch(`/api/claims/${claimId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      reload();
      if (onChange) onChange();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p>Loading claims...</p>;
  if (error) return <p className="form-error" role="alert">Could not load the claims: {error}</p>;

  return (
    <section className="claim-list">
      <h2>Claims on this item ({claims.length})</h2>

      {claims.length === 0 && <p className="claim-list-empty">Nobody has claimed this item yet.</p>}

      {actionError && <p className="form-error" role="alert">{actionError}</p>}

      <ul className="claim-list-items">
        {claims.map((claim) => (
          <li key={claim._id} className="claim-card">
            <div className="claim-card-top">
              <strong>{claim.claimantId.name}</strong>
              <span className={`claim-status claim-status--${claim.status}`}>
                {STATUS_LABELS[claim.status]}
              </span>
            </div>
            <p className="claim-card-date">Sent on {formatDate(claim.createdAt)}</p>
            <p className="claim-card-answer">Answer: &quot;{claim.answer}&quot;</p>

            {/* Buttons only while the claim is waiting for a decision */}
            {claim.status === 'pending' && (
              <div className="claim-card-actions">
                <button
                  type="button"
                  disabled={busyId === claim._id}
                  onClick={() => handleDecision(claim._id, 'approved')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="button--secondary"
                  disabled={busyId === claim._id}
                  onClick={() => handleDecision(claim._id, 'rejected')}
                >
                  Reject
                </button>
              </div>
            )}

            {/* Once approved, finder and claimant can write to each other */}
            {claim.status === 'approved' && <Link to={`/claims/${claim._id}`}>Open messages</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}
