// The claim page, route /claims/:id: the item, who is talking, and the messages.
// Feature 5 Messages (Charbel).
// Only the finder and the claimant can open it (the server answers 404 to anyone else).
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import MessageList from '../components/MessageList.jsx';
import MessageForm from '../components/MessageForm.jsx';
import './ClaimPage.css';

export default function ClaimPage() {
  // The claim id from the address, for example /claims/6732a1...
  const { id } = useParams();
  const claimRequest = useApi(`/api/claims/${id}`);
  const messagesRequest = useApi(`/api/messages/${id}`);

  if (claimRequest.loading) return <p>Loading the claim...</p>;
  if (claimRequest.error) {
    return <p className="form-error" role="alert">Could not load this claim: {claimRequest.error}</p>;
  }

  const claim = claimRequest.data;
  // itemId comes with the item's title and the finder's name; claimantId with the claimant's name
  const item = claim.itemId;
  const finderName = item.userId.name;
  const claimantName = claim.claimantId.name;

  return (
    <section className="claim-page">
      <div className="claim-page-header">
        <h1>{item.title}</h1>
        <p className="claim-page-people">
          {claim.status === 'approved' ? 'Claim approved' : 'Claim not approved yet'} · {finderName} and {claimantName}
        </p>
        <Link to={`/items/${item._id}`}>Back to the item</Link>
      </div>

      {/* The messages, with their own loading and error states */}
      {messagesRequest.loading && <p>Loading messages...</p>}
      {messagesRequest.error && (
        <p className="form-error" role="alert">Could not load the messages: {messagesRequest.error}</p>
      )}
      {messagesRequest.data && <MessageList messages={messagesRequest.data} />}

      {/* Messages can only be sent once the finder approved the claim */}
      {claim.status === 'approved' ? (
        <MessageForm claimId={claim._id} onSent={messagesRequest.reload} />
      ) : (
        <p className="claim-page-note">You can send messages once the finder approves the claim.</p>
      )}
    </section>
  );
}
