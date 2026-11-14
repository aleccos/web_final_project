// Tests for the claim form. Feature 4 Claims (Charbel).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ClaimForm from './ClaimForm.jsx';

// A found item as the item page would pass it
const ITEM = {
  _id: 'item1',
  title: 'Keys with a blue keychain',
  verifyQuestion: 'What is written on the keychain?',
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ClaimForm', () => {
  it('shows the finder question and refuses an empty answer', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    render(<ClaimForm item={ITEM} />);

    await user.click(screen.getByRole('button', { name: 'Send my claim' }));

    expect(screen.getByLabelText('What is written on the keychain?')).toBeInTheDocument();
    expect(screen.getByText('Please write an answer')).toBeInTheDocument();
    // Nothing was sent to the server
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends the claim and shows a confirmation', async () => {
    // Pretend the API answered 201
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ _id: 'claim1', status: 'pending' }),
    });
    const user = userEvent.setup();
    render(<ClaimForm item={ITEM} />);

    await user.type(screen.getByLabelText('What is written on the keychain?'), 'USJ Ingenieurs');
    await user.click(screen.getByRole('button', { name: 'Send my claim' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your claim was sent');
    // The body has the item id and the answer, and no user id (the server takes it from the token)
    const options = fetchSpy.mock.calls[0][1];
    expect(JSON.parse(options.body)).toEqual({ itemId: 'item1', answer: 'USJ Ingenieurs' });
  });

  it('shows the message from the server when the claim is refused', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ error: 'You already claimed this item' }),
    });
    const user = userEvent.setup();
    render(<ClaimForm item={ITEM} />);

    await user.type(screen.getByLabelText('What is written on the keychain?'), 'USJ Ingenieurs');
    await user.click(screen.getByRole('button', { name: 'Send my claim' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('You already claimed this item');
  });
});
