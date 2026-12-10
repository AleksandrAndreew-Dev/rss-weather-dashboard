import type { WeatherCardProps } from '../types/types';
export default function WeatherCard({ weather, city, units }: WeatherCardProps) {
  return (
    <article>
      {weather.status === 'loading' && <p>Loading...</p>}
      {weather.status === 'error' && <p>Error: {weather.error}</p>}
      {weather.status === 'success' && (
        <>
          <h2>{city}</h2>
          <p>
            {weather.data?.tempC}
            {units === 'imperial' ? '°F' : '°C'}
          </p>
          <p>{weather.data?.code}</p>
          <p>{weather.data?.fetchedAt && new Date(weather.data?.fetchedAt).toLocaleString()}</p>
        </>
      )}
    </article>
  );
}
