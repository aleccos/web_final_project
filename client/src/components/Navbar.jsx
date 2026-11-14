// The bar at the top of every page, with links to the main pages.
// Feature 8, Charbel.
// Link and NavLink change the page without reloading the whole website.
// NavLink also adds the class "active" to the link of the page we are on.
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './Navbar.css';

export default function Navbar() {
  // user is null when nobody is logged in, otherwise { id, name, email, role }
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
        {/* The name of the site, goes back to the list of items. The tag before it is drawn in Navbar.css */}
        <Link to="/" className="navbar-brand">FindIt USJ</Link>

        {/* The other pages: the last links depend on whether someone is logged in */}
        <div className="navbar-links">
          <NavLink to="/items/new" className="navbar-link">Post an item</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className="navbar-link">My dashboard</NavLink>
              {/* Only security staff (role "admin") see the admin panel */}
              {user.role === 'admin' && <NavLink to="/admin" className="navbar-link">Admin</NavLink>}
              {/* The name of the person logged in, so they know which account they use */}
              <span className="navbar-user">{user.name}</span>
              {/* A button, not a link, because it does an action instead of opening a page */}
              <button type="button" className="navbar-logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="navbar-link">Log in</NavLink>
              <NavLink to="/signup" className="navbar-link navbar-link--outlined">Create an account</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
