// The frame around every page: navbar on top, the page in the middle, footer at the bottom.
// Feature 8, Charbel.
import Navbar from './Navbar.jsx';
import './Layout.css';

// children is the page chosen by the router in App.jsx
export default function Layout({ children }) {
  return (
    // One wrapper so Layout.css can place the three parts in a grid
    <div className="layout">
      {/* The links at the top of every page */}
      <Navbar />

      {/* The current page goes here */}
      <main className="layout-main">{children}</main>

      {/* A short line at the bottom of every page */}
      <footer className="layout-footer">
        <p>FindIt USJ. Lost and found for the USJ campuses.</p>
      </footer>
    </div>
  );
}
