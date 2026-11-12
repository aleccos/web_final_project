// Shown for any address that is not one of our pages.
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section>
      <h1>Page not found</h1>
      <p>This address does not match any page.</p>
      <Link to="/">Back to the list of items</Link>
    </section>
  );
}
