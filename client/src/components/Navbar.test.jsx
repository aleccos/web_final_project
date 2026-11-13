// Checks that the navbar shows each link and that it points to the right page.
// Feature 8, Charbel.
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar.jsx';

// Remove the navbar drawn by one test before the next test starts
afterEach(cleanup);

// Link only works inside a router, so the test wraps the navbar in MemoryRouter
function renderNavbar() {
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );
}

describe('Navbar', () => {
  it('shows the site name linking to the home page', () => {
    renderNavbar();
    expect(screen.getByRole('link', { name: 'FindIt USJ' })).toHaveAttribute('href', '/');
  });

  it('shows a link to each main page', () => {
    renderNavbar();
    expect(screen.getByRole('link', { name: 'Post an item' })).toHaveAttribute('href', '/items/new');
    expect(screen.getByRole('link', { name: 'My dashboard' })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
  });
});
