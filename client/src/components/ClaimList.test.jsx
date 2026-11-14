// Tests for the list of claims on an item. Feature 4 Claims (Charbel).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ClaimList from './ClaimList.jsx';

// Two claims as GET /api/claims?itemId=... returns them
const CLAIMS = [
  {
    _id: 'claim1',
    status: 'pending',
    answer: 'USJ Ingenieurs, with a small bottle opener',
    createdAt: '2026-11-11T09:30:00.000Z',
    claimantId: { _id: 'u2', name: 'Karim Nassar' },
  },
  {
    _id: 'claim2',
    status: 'rejected',
    answer: 'My name',
    createdAt: '2026-11-11T10:00:00.000Z',
    claimantId: { _id: 'u3', name: 'Joe Khoury' },
  },
];

// A fake answer from the API
function apiAnswer(body) {
  return { ok: true, status: 200, json: async () => body };
}

// Link only works inside a router
function renderList() {
  render(
    <MemoryRouter>
      <ClaimList itemId="item1" />
    </MemoryRouter>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ClaimList', () => {
  it('says so when nobody has claimed the item', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(apiAnswer([]));
    renderList();

    expect(await screen.findByText('Nobody has claimed this item yet.')).toBeInTheDocument();
  });

  it('shows buttons only on the pending claim, and approves it', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(apiAnswer(CLAIMS));
    const user = userEvent.setup();
    renderList();

    expect(await screen.findByText('Claims on this item (2)')).toBeInTheDocument();
    // One Approve button: the rejected claim has none
    expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Approve' }));

    // The second request is the PATCH on the pending claim
    const [url, options] = fetchSpy.mock.calls[1];
    expect(url).toContain('/api/claims/claim1');
    expect(options.method).toBe('PATCH');
    expect(JSON.parse(options.body)).toEqual({ status: 'approved' });
  });
});
