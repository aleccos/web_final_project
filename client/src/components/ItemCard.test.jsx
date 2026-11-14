// Tests for ItemCard. Feature 2 Items (Selim).
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ItemCard from './ItemCard.jsx';

const card = {
  _id: '6731f0aa00000000000000a1',
  type: 'found',
  status: 'claimed',
  title: 'USJ student card',
  category: 'Cards and IDs',
  campus: 'CST',
  date: '2026-11-12T00:00:00.000Z',
  photoUrl: '',
};

function renderCard(item) {
  render(
    <MemoryRouter>
      <ItemCard item={item} />
    </MemoryRouter>
  );
}

describe('ItemCard', () => {
  it('links to the item page and shows its details', () => {
    renderCard(card);
    expect(screen.getByRole('link')).toHaveAttribute('href', `/items/${card._id}`);
    expect(screen.getByText('USJ student card')).toBeInTheDocument();
    expect(screen.getByText('Cards and IDs · CST')).toBeInTheDocument();
    expect(screen.getByText('12 November 2026')).toBeInTheDocument();
  });

  it('shows "Claimed" but hides "Open"', () => {
    renderCard(card);
    expect(screen.getByText('claimed')).toBeInTheDocument();

    renderCard({ ...card, _id: '6731f0aa00000000000000a2', status: 'open' });
    expect(screen.queryByText('open')).not.toBeInTheDocument();
  });

  it('shows "No photo" when there is no photo, and is not a link before it is saved', () => {
    renderCard({ ...card, _id: undefined });
    expect(screen.getByText('No photo')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
