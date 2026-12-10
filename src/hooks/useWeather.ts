import { useEffect, useState } from 'react';

import type { Units, WeatherState } from '../types/types';
import { fetchWeatherByCity } from '../api/weather';
export function useWeather(city: string, units: Units): WeatherState {
  const [state, setState] = useState<WeatherState>({ status: 'idle' });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const fetchWeather = async () => {
      if (!city || city.trim().length === 0) {
        setState((prev) => ({ ...prev, status: 'idle' }));
        return;
      }

      try {
        setState((prev) => ({ ...prev, status: 'loading' }));
        const data = await fetchWeatherByCity(city, units, signal);
        setState((prev) => ({
          ...prev,
          status: 'success',
          data: {
            ...data,
            fetchedAt: Date.now(),
          },
        }));
      } catch (e) {
        if (signal.aborted) {
          return;
        }
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: `${e instanceof Error ? e.message : String(e)}`,
        }));
      }
    };

    fetchWeather();
    return () => controller.abort();
  }, [city, units]);
  return state;
}
