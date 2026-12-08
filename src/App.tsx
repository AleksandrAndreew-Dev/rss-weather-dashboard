import { useState } from 'react';
import SearchBar from './components/SearchBar';
import type { Units } from './types/types';
export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);

  function handleQueryChange(city: string) {
    setQuery(city);
  }
  function handleUnitsChange(newUnits: Units) {
    setUnits(newUnits);
  }
  function handleSearch() {
    setLoading(true);
  }

  return (
    <>
      <main>
        <h1>RSS Weather Dashboard</h1>
        <p>
          <SearchBar
            query={query}
            units={units}
            onQueryChange={handleQueryChange}
            onUnitsChange={handleUnitsChange}
            onSearch={handleSearch}
            loading={loading}
          ></SearchBar>
        </p>
      </main>
      <section className="results-container">
        <h3>Search Results</h3>
      </section>
    </>
  );
}
