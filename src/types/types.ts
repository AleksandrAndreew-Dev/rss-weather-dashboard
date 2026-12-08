export type Units = 'metric' | 'imperial';

export interface SearchBarProps {
  query: string;
  units: Units;
  onQueryChange: (value: string) => void;
  onUnitsChange: (value: Units) => void;
  onSearch: () => void;
  loading: boolean;
}
