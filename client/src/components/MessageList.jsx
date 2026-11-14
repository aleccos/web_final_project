// The messages between the finder and the claimant, oldest first.
// Feature 5 Messages (Charbel).
// My own messages are on the right, the other person's on the left.
//   <MessageList messages={messages} />
import { useAuth } from '../auth/AuthContext.jsx';
import './MessageList.css';

// "2026-11-12T08:15:00.000Z" becomes "12 Nov, 10:15" (in the user's own time zone)
function formatTime(isoDate) {
  return new Date(isoDate).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MessageList({ messages }) {
  // The logged-in user, to know which messages are mine
  const { user } = useAuth();

  if (messages.length === 0) {
    return (
      <p className="message-list-empty">
        No messages yet. Write the first one to agree on where to meet.
      </p>
    );
  }

  return (
    <ul className="message-list">
      {messages.map((message) => {
        // senderId comes with the sender's name: { _id, name }
        const isMine = user !== null && message.senderId._id === user.id;
        return (
          <li key={message._id} className={isMine ? 'message message--mine' : 'message'}>
            <p className="message-meta">
              {isMine ? 'You' : message.senderId.name} · {formatTime(message.createdAt)}
            </p>
            <p className="message-text">{message.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
