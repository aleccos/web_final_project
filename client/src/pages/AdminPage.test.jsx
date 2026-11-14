// Tests for the admin panel. Feature 7 Admin panel (Alex).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext.jsx';
import AdminPage from './AdminPage.jsx';

const ITEM = {
  _id: '6731f0aa00000000000000a1',
  type: 'found',
  status: 'open',
  title: 'Free iPhones, click here',
  campus: 'CST',
  createdAt: '2026-11-14T09:00:00.000Z',
  userId: { name: 'Spam Bot', email: 'spam.bot@net.usj.edu.lb' },
};

// Pretend someone is logged in, like AuthContext saves it after a login
function logInAs(role) {
  localStorage.setItem('token', 'fake-token');
  localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Rita', email: 'rita.khoury@net.usj.edu.lb', role }));
}

// The admin page inside the same wrappers as the real app, plus a fake login page
function renderAdminPage() {
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <AuthProvider>
        <Routes>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('AdminPage', () => {
  it('sends a visitor who is not logged in to the login page', () => {
    renderAdminPage();
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('tells a normal user the page is for staff, without asking the API', () => {
    logInAs('user');
    const fetch = vi.spyOn(globalThis, 'fetch');
    renderAdminPage();
    expect(screen.getByText('Only campus security staff can see this page.')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('lists every post for an admin and deletes one', async () => {
    logInAs('admin');
    // First answer: the list. Second: the delete (204). Third: the list again, now empty.
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [ITEM] })
      .mockResolvedValueOnce({ ok: true, status: 204 })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    // Answer "OK" to the "Delete ...?" question
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderAdminPage();
    expect(await screen.findByText('Free iPhones, click here')).toBeInTheDocument();
    expect(screen.getByText('spam.bot@net.usj.edu.lb')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    // The second call is the DELETE of this item
    const [url, options] = fetch.mock.calls[1];
    expect(url).toContain(`/api/admin/items/${ITEM._id}`);
    expect(options.method).toBe('DELETE');
    // After the reload the list is empty
    expect(await screen.findByText('Nobody has posted an item yet.')).toBeInTheDocument();
  });
});
