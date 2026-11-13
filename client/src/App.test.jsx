// Checks that the routes show the right page.
// MemoryRouter lets the test choose the address without a real browser.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';

// Same wrappers as main.jsx, so pages that use useAuth() work here too
function renderAt(address) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('App routes', () => {
  it('shows the list of items on the home page', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Lost and found items' })).toBeInTheDocument();
  });

  it('shows the not found page for an unknown address', () => {
    renderAt('/this-page-does-not-exist');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
