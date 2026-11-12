// The frame around every page: navbar on top, the page in the middle.
// Feature 8, Charbel. Placeholder from the scaffold.
import Navbar from './Navbar.jsx';

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
}
