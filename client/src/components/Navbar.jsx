// The bar at the top of every page, with links to the main pages.
// Feature 8, Charbel.
// Link changes the page without reloading the whole website.
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './Navbar.css';

export default function Navbar() {
  // user is null when nobody is logged in
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Forget the login, then go back to the list of items
  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    // header is the top part of the page
    <header className="navbar">
      {/* nav holds the main links of the website */}
      <nav className="navbar-inner">
        {/* The name of the site, goes back to the list of items */}
        <Link to="/" className="navbar-brand">FindIt USJ</Link>

        {/* The other pages: the last links depend on whether someone is logged in */}
        <div className="navbar-links">
          <Link to="/items/new" className="navbar-link">Post an item</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="navbar-link">My dashboard</Link>
              {/* The name of the person logged in, so they know which account they use */}
              <span className="navbar-user">{user.name}</span>
              {/* A button, not a link, because it does an action instead of opening a page */}
              <button type="button" className="navbar-link navbar-logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Log in</Link>
              <Link to="/signup" className="navbar-link">Create an account</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
