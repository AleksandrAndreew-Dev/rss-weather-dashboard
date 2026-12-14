import type { SavedLocation, Action } from '../types/types';

export function locationsReducer(state: SavedLocation[], action: Action): SavedLocation[] {
  switch (action.type) {
    case 'add':
      return [...state, action.location];

    case 'remove':
      return state.filter((location) => location.id !== action.id);

    case 'refetchStart':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading' } : location,
      );
    case 'refetchSuccess':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, weather: action.weather, status: 'success', error: undefined }
          : location,
      );
    case 'refetchError':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, error: action.error, status: 'error' }
          : location,
      );
  }
}
