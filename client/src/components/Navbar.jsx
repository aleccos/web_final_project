// Links to the main pages.
// Feature 8, Charbel. Placeholder from the scaffold.
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header>
      <nav>
        <Link to="/">FindIt USJ</Link>
        <Link to="/items/new">Post an item</Link>
        <Link to="/dashboard">My dashboard</Link>
        <Link to="/login">Log in</Link>
      </nav>
    </header>
  );
}
