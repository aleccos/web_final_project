// Checks that the navbar shows the right links for a visitor and for a logged-in user.
// Feature 8, Charbel.
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext.jsx';
import Navbar from './Navbar.jsx';

// Link only works inside a router, and useAuth only works inside AuthProvider
function renderNavbar() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    </MemoryRouter>
  );
}

// AuthProvider reads the login from localStorage, so each test starts logged out
afterEach(() => {
  localStorage.clear();
});

describe('Navbar', () => {
  it('shows the site name linking to the home page', () => {
    renderNavbar();
    expect(screen.getByRole('link', { name: 'FindIt USJ' })).toHaveAttribute('href', '/');
  });

  it('shows Post an item, Log in and Create an account to a visitor', () => {
    renderNavbar();
    expect(screen.getByRole('link', { name: 'Post an item' })).toHaveAttribute('href', '/items/new');
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/signup');
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('shows My dashboard and Log out to a logged-in user, and logs out on click', async () => {
    // Pretend someone logged in earlier
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: 'u1', name: 'Rita Haddad', email: 'rita.haddad@net.usj.edu.lb', role: 'user' }));
    const user = userEvent.setup();
    renderNavbar();

    expect(screen.getByRole('link', { name: 'My dashboard' })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByText('Rita Haddad')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument();

    // A normal user does not see the admin panel
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(localStorage.getItem('token')).toBeNull();
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
  });

  it('shows the Admin link only to an admin', () => {
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: 'u9', name: 'Security desk CST', email: 'security.cst@net.usj.edu.lb', role: 'admin' }));
    renderNavbar();

    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin');
  });
});
