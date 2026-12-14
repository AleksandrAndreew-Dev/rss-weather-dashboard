import { describe, expect, it } from 'vitest';
import { locationsReducer } from './locationsReducer';
import type { SavedLocation } from '../types/types';

const PARIS: SavedLocation = {
  id: 'p1',
  name: 'Paris',
  latitude: 48.8,
  longitude: 2.3,
  units: 'metric',
  status: 'idle',
  weather: { tempC: 12, code: 3, fetchedAt: 1000 },
};
const LONDON: SavedLocation = {
  id: 'p3',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'idle',
  weather: { tempC: 9, code: 2, fetchedAt: 4000 },
};

describe('LocationsReducer', () => {
  it('«keeps cached weather on refetchError', () => {
    const result = locationsReducer([PARIS], { type: 'refetchError', id: 'p1', error: 'error' });
    expect(result).toEqual([
      {
        ...PARIS,
        status: 'error',
        error: 'error',
      },
    ]);
  });
  it('add new location to the end of the list', () => {
    const result = locationsReducer([PARIS], {
      type: 'add',
      location: {
        id: 'p2',
        name: 'Tokyo',
        latitude: 35.6762,
        longitude: 139.6503,
        units: 'metric',
        status: 'idle',
      },
    });
    expect(result.length).toBe(2);
    expect(result[0]).toEqual({
      id: 'p1',
      name: 'Paris',
      latitude: 48.8,
      longitude: 2.3,
      units: 'metric',
      status: 'idle',
      weather: { tempC: 12, code: 3, fetchedAt: 1000 },
    });
  });
  it('remove location from the list', () => {
    const result = locationsReducer([PARIS, LONDON], { type: 'remove', id: 'p1' });
    expect(result.length).toBe(1);
    expect(result).toEqual([LONDON]);
  });
});

describe('LocationsReducer on refetch action', () => {
  it('sets status loading, and does not update weather', () => {
    const result = locationsReducer([PARIS], {
      type: 'refetchStart',
      id: 'p1',
    });
    expect(result).toEqual([
      {
        ...PARIS,
        status: 'loading',
      },
    ]);
  });
  it('updates weather when refetchSuccess', () => {
    const state = [PARIS];
    const result = locationsReducer(state, {
      type: 'refetchSuccess',
      id: 'p1',
      weather: {
        tempC: 15,
        code: 3,
        fetchedAt: 2000,
      },
    });
    expect(result).toEqual([
      {
        ...PARIS,
        status: 'success',
        weather: {
          tempC: 15,
          code: 3,
          fetchedAt: 2000,
        },
      },
    ]);
    expect(result[0].error).toBeUndefined();
    expect(PARIS.status).toBe('idle');
    expect(result[0]).not.toBe(PARIS);
    expect(state).toEqual([PARIS]);
  });
});
describe('LocationsReducer on refetch action - refetchError', () => {
  it('refetchError updates status and error', () => {
    const result = locationsReducer([PARIS], {
      type: 'refetchError',
      id: 'p1',
      error: 'network down',
    });
    expect(result).toEqual([
      {
        ...PARIS,
        status: 'error',
        error: 'network down',
      },
    ]);
    const aftersuccess = locationsReducer(result, {
      type: 'refetchSuccess',
      id: 'p1',
      weather: {
        tempC: 15,
        code: 3,
        fetchedAt: 2000,
      },
    });
    expect(aftersuccess[0].error).toBeUndefined();
  });
});
