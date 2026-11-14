// The search box and filters above the list of items.
// Feature 2 Items (Selim).
// The page keeps the filters in its state; this component shows them and
// calls onChange(newFilters) when the user changes one.
import { useState } from 'react';
import { CATEGORIES, CAMPUSES, NO_FILTERS } from './itemOptions.js';
import './ItemFilters.css';

// The three buttons for the type of item
const TYPE_BUTTONS = [
  { value: '', label: 'All' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];

export default function ItemFilters({ filters, onChange }) {
  // The search text is only sent when the user presses Enter or "Search",
  // not at every letter, so we do not send a request per key
  const [searchText, setSearchText] = useState(filters.search);
  // On phones the other filters are hidden until "More filters" is pressed
  const [showMore, setShowMore] = useState(false);

  function handleSearch(e) {
    e.preventDefault();
    onChange({ ...filters, search: searchText.trim() });
  }

  // One handler for the dropdowns and the dates: the input's name is the filter's name
  function handleChange(e) {
    const { name, value } = e.target;
    onChange({ ...filters, [name]: value });
  }

  function handleClear() {
    setSearchText('');
    onChange(NO_FILTERS);
  }

  return (
    <div className="item-filters">
      <form className="item-filters-search" onSubmit={handleSearch} role="search">
        <label htmlFor="filter-search">Search a title or a place</label>
        <div className="item-filters-search-row">
          <input
            id="filter-search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="For example: student card, ESIB"
          />
          <button type="submit">Search</button>
        </div>
      </form>

      <div className="item-filters-types" role="group" aria-label="Lost or found">
        {TYPE_BUTTONS.map((button) => (
          <button
            key={button.label}
            type="button"
            className={filters.type === button.value ? 'item-filters-type is-active' : 'item-filters-type'}
            aria-pressed={filters.type === button.value}
            onClick={() => onChange({ ...filters, type: button.value })}
          >
            {button.label}
          </button>
        ))}
        <button type="button" className="item-filters-more-button" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
          {showMore ? 'Fewer filters' : 'More filters'}
        </button>
      </div>

      <div className={showMore ? 'item-filters-more is-open' : 'item-filters-more'}>
        <div>
          <label htmlFor="filter-category">Category</label>
          <select id="filter-category" name="category" value={filters.category} onChange={handleChange}>
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-campus">Campus</label>
          <select id="filter-campus" name="campus" value={filters.campus} onChange={handleChange}>
            <option value="">All campuses</option>
            {CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>{campus}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-from">From</label>
          <input id="filter-from" name="from" type="date" value={filters.from} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="filter-to">To</label>
          <input id="filter-to" name="to" type="date" value={filters.to} onChange={handleChange} />
        </div>
      </div>

      <button type="button" className="item-filters-clear" onClick={handleClear}>
        Clear filters
      </button>
    </div>
  );
}
