// Tests for the list of messages. Feature 5 Messages (Charbel).
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthProvider } from '../auth/AuthContext.jsx';
import MessageList from './MessageList.jsx';

const MESSAGES = [
  {
    _id: 'm1',
    text: 'I left them at the CST security desk, near the main entrance.',
    createdAt: '2026-11-12T08:15:00.000Z',
    senderId: { _id: 'u1', name: 'Rita Haddad' },
  },
  {
    _id: 'm2',
    text: 'Thank you. I will pick them up after my 12:30 class.',
    createdAt: '2026-11-12T08:40:00.000Z',
    senderId: { _id: 'u2', name: 'Karim Nassar' },
  },
];

// MessageList reads the logged-in user from AuthProvider
function renderList(messages) {
  render(
    <AuthProvider>
      <MessageList messages={messages} />
    </AuthProvider>
  );
}

afterEach(() => {
  localStorage.clear();
});

describe('MessageList', () => {
  it('shows a short message when there is no message yet', () => {
    renderList([]);
    expect(screen.getByText(/No messages yet/)).toBeInTheDocument();
  });

  it('shows "You" on my own messages and the name on the other person\'s', () => {
    // Pretend Karim Nassar is logged in
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: 'u2', name: 'Karim Nassar', email: 'karim.nassar@net.usj.edu.lb', role: 'user' }));
    renderList(MESSAGES);

    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Rita Haddad');
    expect(items[0]).not.toHaveClass('message--mine');
    expect(items[1]).toHaveTextContent('You');
    expect(items[1]).toHaveClass('message--mine');
  });
});
