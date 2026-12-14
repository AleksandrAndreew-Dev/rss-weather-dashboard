import WeatherCard from './WeatherCard';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { WeatherDisplay } from '../types/types';

const BASE: WeatherDisplay = {
  data: {
    tempC: 10,
    code: 1,
    fetchedAt: 1234567890,
  },
  name: 'New York',
  units: 'metric',
  refreshing: false,
};

describe('WeatherCard', () => {
  it('cache first and shows spinner', () => {
    render(<WeatherCard {...BASE} refreshing={true} />);
    expect(document.querySelector('.spinner-ring')).toBeInTheDocument();
    expect(screen.getByText('10°C')).toBeInTheDocument();
  });
  it('shows data without spinner', () => {
    render(<WeatherCard {...BASE} />);
    expect(document.querySelector('.spinner-ring')).not.toBeInTheDocument();
    expect(screen.getByText('10°C')).toBeInTheDocument();
  });
  it('shows spinner without data', () => {
    render(<WeatherCard {...BASE} data={undefined} name={undefined} refreshing={true} />);
    expect(document.querySelector('.spinner-ring')).toBeInTheDocument();
    expect(screen.queryByText('10°C')).not.toBeInTheDocument();
  });
  it('shows nothing if no city', () => {
    render(<WeatherCard {...BASE} name={undefined} />);
    expect(screen.queryByText('New York')).not.toBeInTheDocument();
  });
  it('shows error', () => {
    render(<WeatherCard {...BASE} error="badCity not found" data={undefined} />);
    expect(screen.getByText('badCity not found')).toBeInTheDocument();
  });
  it('renders empty card with no data', () => {
    render(<WeatherCard refreshing={false} units="metric" />);
    expect(screen.queryByText('New York')).not.toBeInTheDocument();
    expect(document.querySelector('.spinner-ring')).not.toBeInTheDocument();
  });
});
