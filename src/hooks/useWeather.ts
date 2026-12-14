import { useEffect, useState } from 'react';

import type { WeatherRequest, WeatherState } from '../types/types';
import { getCityCoords, getWeatherData } from '../api/weather';
export default function useWeather(request: WeatherRequest | null): WeatherState {
  const [state, setState] = useState<WeatherState>({ status: 'idle' });
  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const { signal } = controller;
    const fetchWeather = async () => {
      try {
        let coords: {
          latitude: number;
          longitude: number;
        };
        if (request.type === 'search') {
          coords = await getCityCoords(request.city, signal);
          setState((prev) => ({ ...prev, status: 'loading' }));
        } else {
          setState((prev) => ({ ...prev, status: 'loading' }));
          coords = { latitude: request.latitude, longitude: request.longitude };
        }
        const current = await getWeatherData(
          coords.latitude,
          coords.longitude,
          request.units,
          signal,
        );

        setState((prev) => ({
          ...prev,
          status: 'success',
          data: {
            tempC: current.temperature_2m,
            code: current.weather_code,
            fetchedAt: Date.now(),
          },
        }));
      } catch (e) {
        if (signal.aborted) return;
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: `${e instanceof Error ? e.message : String(e)}`,
        }));
      }
    };

    fetchWeather();
    return () => controller.abort();
  }, [request]);
  return state;
}
