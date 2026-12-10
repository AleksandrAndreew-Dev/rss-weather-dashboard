import type { Units, CurrentWeather } from '../types/types';

function setUnits(units: Units) {
  if (units === 'metric') return 'celsius';
  return 'fahrenheit';
}
export async function getCityCoords(city: string, signal: AbortSignal) {
  return await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    { signal },
  );
}

function checkWeatherData(current_weather: CurrentWeather) {
  if (current_weather.temperature_2m === undefined || current_weather.weathercode === undefined) {
    throw new Error('No weather data found');
  }
}
export async function getWeatherData(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
) {
  const unitsTemp = setUnits(units);
  return await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&temperature_unit=${unitsTemp}&current_weather=true&hourly=temperature_2m&daily=weathercode&timezone=auto`,
    { signal },
  );
}

export async function fetchWeatherByCity(city: string, units: Units, signal: AbortSignal) {
  const geoRes = await getCityCoords(city, signal);
  if (!geoRes.ok) {
    throw new Error(`Error: ${geoRes.status}`);
  }
  const res = await geoRes.json();
  if (!res.results || res.results.length === 0) {
    throw new Error(`City: ${city} not found`);
  }
  const { latitude, longitude } = res.results[0];
  const weatherRes = await getWeatherData(latitude, longitude, units, signal);
  if (!weatherRes.ok) {
    throw new Error('Error fetching data');
  }
  const { current_weather } = await weatherRes.json();
  checkWeatherData(current_weather);
  return {
    tempC: current_weather.temperature_2m,
    code: current_weather.weathercode,
  };
}
