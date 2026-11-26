// Tests for the items list page and the login check of the item pages. Feature 2 Items (Selim).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext.jsx';
import ItemsPage from './ItemsPage.jsx';
import NewItemPage from './NewItemPage.jsx';
import DashboardPage from './DashboardPage.jsx';

// Pretend the API answered with this list
function fakeApi(items) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => items,
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('ItemsPage', () => {
  it('shows the items from the API', async () => {
    fakeApi([
      { _id: '6731f0aa00000000000000a1', type: 'found', status: 'open', title: 'USJ student card', category: 'Cards and IDs', campus: 'CST', date: '2026-11-12T00:00:00.000Z' },
    ]);
    render(
      <MemoryRouter>
        <ItemsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('USJ student card')).toBeInTheDocument();
    expect(screen.getByText('1 item, newest first')).toBeInTheDocument();
  });

  it('asks the API again with the filter when one is chosen', async () => {
    const fetch = fakeApi([]);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ItemsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText(/No items match these filters/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Found' }));

    const lastUrl = fetch.mock.calls[fetch.mock.calls.length - 1][0];
    expect(lastUrl).toContain('/api/items?type=found');
  });
});

describe('NewItemPage', () => {
  it('sends a visitor who is not logged in to the login page', () => {
    render(
      <MemoryRouter initialEntries={['/items/new']}>
        <AuthProvider>
          <Routes>
            <Route path="/items/new" element={<NewItemPage />} />
            <Route path="/login" element={<p>Login page</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });
});

describe('DashboardPage', () => {
  it('sends a visitor who is not logged in to the login page without calling the API', () => {
    const fetch = fakeApi([]);
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/login" element={<p>Login page</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});
