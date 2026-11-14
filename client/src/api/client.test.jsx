// Tests for apiFetch and the automatic logout when the token expires.
// Feature 0 Scaffold and 1 Auth (Alex).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../auth/AuthContext.jsx';
import { apiFetch } from './client.js';

// Pretend the API answered 401 "Your session has expired"
function fakeExpiredToken() {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ error: 'Your session has expired, please log in again' }),
  });
}

// Pretend someone logged in earlier, like AuthContext saves it
function saveLogin() {
  localStorage.setItem('token', 'old-token');
  localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Rita', email: 'rita.khoury@net.usj.edu.lb', role: 'user' }));
}

// A tiny component that shows who AuthProvider thinks is logged in
function WhoIsLoggedIn() {
  const { user } = useAuth();
  return <p>{user ? `Logged in as ${user.name}` : 'Logged out'}</p>;
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('apiFetch', () => {
  it('throws the error message the API sent', async () => {
    fakeExpiredToken();
    await expect(apiFetch('/api/items/mine')).rejects.toThrow('Your session has expired, please log in again');
  });

  it('logs the person out when the API refuses their token', async () => {
    saveLogin();
    fakeExpiredToken();
    render(
      <AuthProvider>
        <WhoIsLoggedIn />
      </AuthProvider>
    );
    expect(screen.getByText('Logged in as Rita')).toBeInTheDocument();

    // act: wait for React to finish updating after the request
    await act(async () => {
      await apiFetch('/api/items/mine').catch(() => {});
    });

    expect(screen.getByText('Logged out')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
