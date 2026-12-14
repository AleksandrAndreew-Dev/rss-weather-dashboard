import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import useWeather from './useWeather';
import { getCityCoords, getWeatherData } from '../api/weather';
import type { SearchQuery } from '../types/types';

vi.mock('../api/weather', () => {
  return {
    getWeatherData: vi.fn(),
    getCityCoords: vi.fn(),
  };
});

const mockedGetCityCoords = vi.mocked(getCityCoords);
const mockedGetWeatherData = vi.mocked(getWeatherData);
const initialProps: { request: SearchQuery | null } = { request: null };
function renderWeatherHook() {
  return renderHook((props: { request: SearchQuery | null }) => useWeather(props.request), {
    initialProps,
  });
}

const NY = { name: 'New York', latitude: 40.7128, longitude: -74.006 };
const WEATHER_NY = {
  temperature_2m: 25,
  weather_code: 800,
};
const REQUEST_NY: SearchQuery = { city: 'New York', units: 'metric', id: 1, type: 'search' };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useWeather without request', () => {
  it('stays idle and never calls the api', () => {
    const { result } = renderWeatherHook();

    expect(result.current.status).toBe('idle');
    expect(mockedGetCityCoords).not.toHaveBeenCalled();
    expect(mockedGetWeatherData).not.toHaveBeenCalled();
  });
});

describe('useWeather on success path', () => {
  it('returns success and weather data when the city is found', async () => {
    const { result, rerender } = renderWeatherHook();
    mockedGetCityCoords.mockResolvedValue(NY);
    mockedGetWeatherData.mockResolvedValue(WEATHER_NY);
    rerender({ request: REQUEST_NY });
    await waitFor(() => {
      expect(result.current.status).toBe('success');
      expect(result.current.data).toEqual({
        tempC: 25,
        code: 800,
        fetchedAt: expect.any(Number),
      });
    });
  });

  it('returns loading while the weather request is in flight', async () => {
    const { result, rerender } = renderWeatherHook();
    mockedGetCityCoords.mockResolvedValue(NY);
    mockedGetWeatherData.mockImplementation(() => {
      return new Promise(() => {});
    });
    rerender({ request: REQUEST_NY });
    await waitFor(() => {
      expect(result.current.status).toBe('loading');
    });
  });
});

describe('useWeather on error path', () => {
  it('returns error when the city is not found', async () => {
    const { result, rerender } = renderWeatherHook();

    mockedGetCityCoords.mockRejectedValue(new Error('City: badCity not found'));
    rerender({ request: { city: 'badCity', units: 'metric', id: 1, type: 'search' } });
    await waitFor(() => {
      expect(result.current.status).toBe('error');
      expect(result.current.error).toContain('badCity');
      expect(mockedGetCityCoords).toHaveBeenCalledTimes(1);
      expect(mockedGetWeatherData).toHaveBeenCalledTimes(0);
    });
  });

  it('returns error when the weather request fails', async () => {
    const { result, rerender } = renderWeatherHook();
    mockedGetCityCoords.mockResolvedValue(NY);
    mockedGetWeatherData.mockRejectedValue(new Error('Weather request failed'));
    rerender({ request: REQUEST_NY });
    await waitFor(() => {
      expect(result.current.status).toBe('error');
      expect(result.current.error).toContain('Weather request failed');
      expect(mockedGetCityCoords).toHaveBeenCalledTimes(1);
      expect(mockedGetWeatherData).toHaveBeenCalledTimes(1);
    });
  });
});
