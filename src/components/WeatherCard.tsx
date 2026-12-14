import type { WeatherDisplay } from '../types/types';
import Spinner from './Spinner';
export default function WeatherCard(display: WeatherDisplay) {
  return (
    <article>
      {display.refreshing && <Spinner />}
      {display.data && (
        <>
          <h2>{display.name}</h2>
          <p>
            {display.data.tempC}
            {display.units === 'imperial' ? '°F' : '°C'}
          </p>
          <p>{display.data.code}</p>
          <p>{new Date(display.data.fetchedAt).toLocaleString()}</p>
        </>
      )}
      {display.error && <p>{display.error}</p>}
    </article>
  );
}
