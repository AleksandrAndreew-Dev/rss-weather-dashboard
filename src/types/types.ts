export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SearchQuery {
  city: string;
  units: Units;
  id: number;
  type: 'search';
}
export interface GeocodingResponse {
  results?: GeocodingResults;
}
export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
}
export type GeocodingResults = GeocodingResult[];

export interface SearchBarProps {
  query: string;
  units: Units;
  onQueryChange: (value: string) => void;
  onUnitsChange: (value: Units) => void;
  onSearch: () => void;
  loading: boolean;
}

export interface WeatherState {
  status: Status;
  data?: WeatherData;
  error?: string;
}

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}
export type CurrentWeather = {
  temperature_2m: number;
  weather_code: number;
};
export interface WeatherResponse {
  current?: CurrentWeather;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface WeatherCardProps {
  weather: WeatherState;
  units: Units;
  city?: string;
}

export interface Refetch {
  type: 'refetch';
  latitude: number;
  longitude: number;
  units: Units;
  id: number;
}

export type WeatherRequest = SearchQuery | Refetch;

export interface Add {
  type: 'add';
  location: SavedLocation;
}
export interface Remove {
  type: 'remove';
  id: string;
}
export interface RefetchStart {
  type: 'refetchStart';
  id: string;
}
export interface RefetchSuccess {
  type: 'refetchSuccess';
  id: string;
  weather: WeatherData;
}
export interface RefetchError {
  type: 'refetchError';
  id: string;
  error: string;
}

export type Action = Add | Remove | RefetchStart | RefetchSuccess | RefetchError;

export interface WeatherDisplay {
  name?: string;
  units: Units;
  data?: WeatherData;
  refreshing: boolean;
  error?: string;
}
