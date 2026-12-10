export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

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
export interface CurrentWeather {
  temperature_2m: number;
  weathercode: number;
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
