import type { SearchBarProps, Units } from '../types/types';

export default function SearchBar({
  query,
  units,
  onQueryChange,
  onUnitsChange,
  onSearch,
  loading,
}: SearchBarProps) {
  return (
    <div className="search-bar">
      <form
        action=""
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
      >
        <label htmlFor="search-input">Search:</label>
        <input
          id="search-input"
          value={query}
          type="text"
          onChange={(e) => onQueryChange(e.target.value)}

          placeholder="Enter City"
        />
        <select
          name="select-units"
          id="select-units"
          value={units}
          onChange={(e) => onUnitsChange(e.target.value as Units)}
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
        <button disabled={loading} type="submit">
          Search
        </button>
      </form>
    </div>
  );
}
