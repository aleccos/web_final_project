// The small LOST / FOUND and OPEN / CLAIMED / RETURNED labels of an item.
// Feature 2 Items (Selim).
import './ItemLabels.css';

// hideOpen: in the list, only unusual statuses are shown, so "open" is hidden there
// showType: false where the type is already written next to it (the dashboard)
export default function ItemLabels({ type, status, hideOpen = false, showType = true }) {
  const showStatus = !(hideOpen && status === 'open');

  return (
    <span className="item-labels">
      {showType && <span className={`item-label item-label--${type}`}>{type === 'lost' ? 'Lost' : 'Found'}</span>}
      {showStatus && <span className={`item-label item-label--${status}`}>{status}</span>}
    </span>
  );
}
