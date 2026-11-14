// Tests for ItemFilters. Feature 2 Items (Selim).
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ItemFilters from './ItemFilters.jsx';
import { NO_FILTERS } from './itemOptions.js';

describe('ItemFilters', () => {
  it('sends type "lost" when Lost is pressed', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ItemFilters filters={NO_FILTERS} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Lost' }));
    expect(onChange).toHaveBeenCalledWith({ ...NO_FILTERS, type: 'lost' });
  });

  it('sends the search only when Search is pressed', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ItemFilters filters={NO_FILTERS} onChange={onChange} />);

    await user.type(screen.getByLabelText('Search a title or a place'), '  student card ');
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(onChange).toHaveBeenCalledWith({ ...NO_FILTERS, search: 'student card' });
  });

  it('empties every filter with Clear filters', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ItemFilters filters={{ ...NO_FILTERS, campus: 'CST', type: 'found' }} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onChange).toHaveBeenCalledWith(NO_FILTERS);
  });
});
