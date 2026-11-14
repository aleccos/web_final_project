// "Possible matches": found items that could be the lost item on this page.
// Feature 3 Match suggestions (Selim). Shown only to the person who posted the lost item.
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { formatDate, photoSrc } from './itemOptions.js';
import './MatchList.css';

export default function MatchList({ itemId }) {
  const { data: matches, loading, error } = useApi(`/api/matches/${itemId}`);

  if (loading) return <p className="match-list-note">Looking for found items that match...</p>;
  if (error) return <p className="field-error">{error}</p>;

  return (
    <section className="match-list">
      <h2>Possible matches ({matches.length})</h2>
      <p className="match-list-note">Found items in the same category, on the same campus, up to 7 days before or after your date.</p>

      {matches.length === 0 ? (
        <p>No found item looks like this one yet.</p>
      ) : (
        <ul className="match-list-items">
          {matches.map((match) => (
            <li key={match._id}>
              <Link to={`/items/${match._id}`} className="match-list-item">
                {match.photoUrl ? (
                  <img src={photoSrc(match.photoUrl)} alt={match.title} loading="lazy" />
                ) : (
                  <span className="match-list-photo--empty">No photo</span>
                )}
                <span className="match-list-text">
                  <strong>{match.title}</strong>
                  <span>Found on {formatDate(match.date)}</span>
                  <span>{match.location}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
