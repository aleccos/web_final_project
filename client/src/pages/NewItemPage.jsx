// Post a lost or found item. Route /items/new.
// Feature 2 Items (Selim). Logged-in users only.
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { apiFetch } from '../api/client.js';
import ItemForm from '../components/ItemForm.jsx';

export default function NewItemPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Nobody logged in: go to the login page instead
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Called by ItemForm once the form is correct and the photo is uploaded.
  // If this throws, ItemForm shows the message above its button.
  async function handleSubmit(values) {
    const item = await apiFetch('/api/items', {
      method: 'POST',
      body: JSON.stringify(values),
    });
    // Open the page of the new item
    navigate(`/items/${item._id}`);
  }

  return (
    <section>
      <h1>Post an item</h1>
      <ItemForm onSubmit={handleSubmit} />
    </section>
  );
}
