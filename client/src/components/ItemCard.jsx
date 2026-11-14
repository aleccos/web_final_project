// One item in the list: photo, labels, title, category, campus and date.
// Feature 2 Items (Selim).
// Also used as the preview next to the item form, before the item exists.
import { Link } from 'react-router-dom';
import ItemLabels from './ItemLabels.jsx';
import { formatDate, photoSrc } from './itemOptions.js';
import './ItemCard.css';

export default function ItemCard({ item }) {
  const content = (
    <>
      {item.photoUrl ? (
        <img className="item-card-photo" src={photoSrc(item.photoUrl)} alt={item.title} loading="lazy" />
      ) : (
        <div className="item-card-photo item-card-photo--empty">No photo</div>
      )}
      <div className="item-card-body">
        <ItemLabels type={item.type} status={item.status} hideOpen />
        <h3 className="item-card-title">{item.title}</h3>
        <p className="item-card-meta">
          {item.category} · {item.campus}
        </p>
        {item.date && <p className="item-card-date">{formatDate(item.date)}</p>}
      </div>
    </>
  );

  // A saved item links to its page. The preview (no _id yet) is not a link.
  if (!item._id) {
    return <div className="item-card">{content}</div>;
  }
  return (
    <Link to={`/items/${item._id}`} className="item-card item-card--link">
      {content}
    </Link>
  );
}
