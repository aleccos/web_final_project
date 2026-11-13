// The bar at the top of every page, with links to the main pages.
// Feature 8, Charbel.
// Link changes the page without reloading the whole website.
import { Link } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  return (
    // header is the top part of the page
    <header className="navbar">
      {/* nav holds the main links of the website */}
      <nav className="navbar-inner">
        {/* The name of the site, goes back to the list of items */}
        <Link to="/" className="navbar-brand">FindIt USJ</Link>

        {/* The other pages */}
        <div className="navbar-links">
          <Link to="/items/new" className="navbar-link">Post an item</Link>
          <Link to="/dashboard" className="navbar-link">My dashboard</Link>
          <Link to="/login" className="navbar-link">Log in</Link>
        </div>
      </nav>
    </header>
  );
}
