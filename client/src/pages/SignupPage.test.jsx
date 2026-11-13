// Tests for the signup form. Feature 1 Auth (Alex).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext.jsx';
import SignupPage from './SignupPage.jsx';

function renderPage() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <SignupPage />
      </AuthProvider>
    </MemoryRouter>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('SignupPage', () => {
  it('refuses an email that is not a USJ email, without calling the API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Full name'), 'Rita Khoury');
    await user.type(screen.getByLabelText('USJ email'), 'rita@gmail.com');
    await user.type(screen.getByLabelText(/Password/), 'cstlibrary2026');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText(/Use your USJ email/)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('saves the token after a successful signup', async () => {
    // Pretend the API answered 201 with a token and the new user
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        token: 'fake-token',
        user: { id: '1', name: 'Rita Khoury', email: 'rita.khoury@net.usj.edu.lb', role: 'user' },
      }),
    });
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Full name'), 'Rita Khoury');
    await user.type(screen.getByLabelText('USJ email'), 'rita.khoury@net.usj.edu.lb');
    await user.type(screen.getByLabelText(/Password/), 'cstlibrary2026');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    // waitFor retries until the async submit has finished
    await waitFor(() => expect(localStorage.getItem('token')).toBe('fake-token'));
  });
});
