// The list of lost and found items, with search and filters. Route /.
// Feature 2 Items (Selim). Anyone can see it, even without logging in.
import { useState } from 'react';
import { useApi } from '../hooks/useApi.js';
import ItemCard from '../components/ItemCard.jsx';
import ItemFilters from '../components/ItemFilters.jsx';
import { NO_FILTERS } from '../components/itemOptions.js';
import './ItemsPage.css';

// { type: 'found', campus: '', ... } -> "type=found" (empty filters are left out)
function filtersToQuery(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([name, value]) => {
    if (value !== '') params.append(name, value);
  });
  return params.toString();
}

export default function ItemsPage() {
  const [filters, setFilters] = useState(NO_FILTERS);

  // When the filters change, the path changes, and useApi loads the list again
  const { data: items, loading, error } = useApi(`/api/items?${filtersToQuery(filters)}`);

  function renderList() {
    if (loading) return <p>Loading items...</p>;
    if (error) return <p className="items-page-error" role="alert">Could not load the items: {error}</p>;
    if (items.length === 0) {
      return <p className="items-page-empty">No items match these filters. Try fewer filters, or press "Clear filters".</p>;
    }
    return (
      <>
        <p className="items-page-count">
          {items.length === 1 ? '1 item' : `${items.length} items`}, newest first
        </p>
        <ul className="items-page-grid">
          {items.map((item) => (
            <li key={item._id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <section>
      <h1>Lost and found items</h1>
      <ItemFilters filters={filters} onChange={setFilters} />
      {renderList()}
    </section>
  );
}
