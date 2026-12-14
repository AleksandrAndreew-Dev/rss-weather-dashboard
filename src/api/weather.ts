import type {
  Units,
  GeocodingResult,
  WeatherResponse,
  CurrentWeather,
  GeocodingResponse,
} from '../types/types';

function setUnits(units: Units) {
  if (units === 'metric') return 'celsius';
  return 'fahrenheit';
}
export async function getCityCoords(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }

  const { results } = (await response.json()) as GeocodingResponse;

  if (!results || results.length === 0) {
    throw new Error(`City: ${city} not found`);
  }
  return results[0];
}

function checkWeatherData({ current }: WeatherResponse) {
  if (
    current === undefined ||
    current.temperature_2m === undefined ||
    current.weather_code === undefined
  ) {
    throw new Error('No weather data found');
  }

  return current;
}
export async function getWeatherData(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const unitsTemp = setUnits(units);
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&temperature_unit=${unitsTemp}&current=temperature_2m,weather_code&timezone=auto`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }
  const data = (await response.json()) as WeatherResponse;

  const { temperature_2m, weather_code } = checkWeatherData(data);
  return { temperature_2m, weather_code };
}
