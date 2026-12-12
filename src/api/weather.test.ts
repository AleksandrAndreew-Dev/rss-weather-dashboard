import { describe, expect, it, vi, afterEach } from 'vitest';
import { getCityCoords, getWeatherData } from './weather';

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status });
}
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getCityCoords', () => {
  it('returns city coords', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          results: [
            {
              name: 'New York',
              latitude: 40.7128,
              longitude: -74.006,
            },
          ],
        }),
      ),
    );

    const expected = await getCityCoords('New York', new AbortController().signal);

    expect(expected).toEqual({
      name: 'New York',
      latitude: 40.7128,
      longitude: -74.006,
    });
  });

  it('throws error on a 500 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    await expect(getCityCoords('New York', new AbortController().signal)).rejects.toThrow(
      'Error: 500',
    );
  });

  it('throws error when city not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          results: [],
        }),
      ),
    );

    await expect(getCityCoords('New York', new AbortController().signal)).rejects.toThrow(
      'City: New York not found',
    );
  });
});

describe('getWeatherData', () => {
  it('returns weather data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          current: {
            temperature_2m: -3.1,
            weather_code: 2,
          },
        }),
      ),
    );
    const expected = await getWeatherData(40.7128, -74.006, 'metric', new AbortController().signal);
    expect(expected).toEqual({
      temperature_2m: -3.1,
      weather_code: 2,
    });
  });

  it('throws error when no weather data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({})));
    await expect(
      getWeatherData(40.7128, -74.006, 'metric', new AbortController().signal),
    ).rejects.toThrow('No weather data found');
  });

  it('throws error when temperature is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          current: {
            weather_code: 2,
          },
        }),
      ),
    );
    await expect(
      getWeatherData(40.7128, -74.006, 'metric', new AbortController().signal),
    ).rejects.toThrow('No weather data found');
  });
});
describe('getWeatherData - units check', () => {
  it('query imperial with result in fahrenheit', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        current: {
          temperature_2m: -3.1,
          weather_code: 2,
        },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await getWeatherData(40.7128, -74.006, 'imperial', new AbortController().signal);
    expect(fetchMock.mock.calls[0][0]).toContain('temperature_unit=fahrenheit');
  });
  it('returns weather data with 0s', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          current: {
            temperature_2m: 0,
            weather_code: 0,
          },
        }),
      ),
    );
    const expected = await getWeatherData(40.7128, -74.006, 'metric', new AbortController().signal);
    expect(expected).toEqual({
      temperature_2m: 0,
      weather_code: 0,
    });
  });
});
