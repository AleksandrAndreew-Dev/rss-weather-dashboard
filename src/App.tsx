import { useState } from 'react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import type { Units, SearchQuery } from './types/types';
import useWeather from './hooks/useWeather';
export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchQuery | null>(null);
  const weather = useWeather(request);
  function handleQueryChange(city: string) {
    setQuery(city);
  }
  function handleUnitsChange(newUnits: Units) {
    setUnits(newUnits);
  }
  function handleSearch() {
    const city = query.trim();
    if (city.length === 0) return;
    return setRequest({ city, units, type: 'search', id: Date.now() });
  }

  return (
    <>
      <main>
        <h1>RSS Weather Dashboard</h1>
        <SearchBar
          query={query}
          units={units}
          onQueryChange={handleQueryChange}
          onUnitsChange={handleUnitsChange}
          onSearch={handleSearch}
          loading={weather.status === 'loading'}
        ></SearchBar>
      </main>
      <section className="results-container">
        <h3>Search Results</h3>
        <WeatherCard
          name={request?.city}
          data={weather.data}
          units={units}
          refreshing={weather.status === 'loading'}
          error={weather.error}
        ></WeatherCard>
      </section>
    </>
  );
}
