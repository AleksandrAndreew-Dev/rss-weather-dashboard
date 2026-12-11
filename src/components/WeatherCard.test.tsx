import WeatherCard from './WeatherCard';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { WeatherCardProps, WeatherState } from '../types/types';

const SUCCESS: WeatherState = {
  status: 'success',
  data: {
    tempC: 10,
    code: 1,
    fetchedAt: 1234567890,
  },
};

const LOADING: WeatherState = { status: 'loading' };
const ERROR: WeatherState = { status: 'error', error: 'City: unknown not found' };
const IDLE: WeatherState = { status: 'idle' };
const BASE: WeatherCardProps = {
  weather: SUCCESS,
  city: 'New York',
  units: 'metric',
};

describe('WeatherCard', () => {
  it('shows the city name and temperature on success', () => {
    render(<WeatherCard {...BASE} />);
    expect(screen.getByText('New York')).toBeInTheDocument();
    expect(screen.getByText('10°C')).toBeInTheDocument();
  });
  it('shows a loading indicator while fetching', () => {
    render(<WeatherCard {...BASE} weather={LOADING} />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
  it('shows an error message on failure', () => {
    render(<WeatherCard {...BASE} weather={ERROR} />);
    expect(screen.getByText(/City: unknown not found/u)).toBeInTheDocument();
  });
  it('renders nothing when idle', () => {
    render(<WeatherCard {...BASE} weather={IDLE} />);
    expect(screen.queryByText('New York')).not.toBeInTheDocument();
  });
  it('shows imperial units when selected', () => {
    render(<WeatherCard {...BASE} units="imperial" />);
    expect(screen.getByText('10°F')).toBeInTheDocument();
    expect(screen.queryByText('10°C')).not.toBeInTheDocument();
  });
  it('hides the heading when city is not provided', () => {
    render(<WeatherCard {...BASE} city={undefined} />);
    expect(screen.queryByText('New York')).not.toBeInTheDocument();
  });
});
