import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCityCoords, getWeatherData } from './api/weather';

vi.mock('./api/weather', () => {
  return {
    getWeatherData: vi.fn(),
    getCityCoords: vi.fn(),
  };
});

const mockedGetCityCoords = vi.mocked(getCityCoords);

const mockedGetWeatherData = vi.mocked(getWeatherData);

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /RSS Weather Dashboard/iu })).toBeInTheDocument();
  });
});

describe('App submit flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('submits a search and shows the weather card', async () => {
    mockedGetCityCoords.mockResolvedValue({
      name: 'London',
      latitude: 51.5073219,
      longitude: -0.1276474,
    });
    mockedGetWeatherData.mockResolvedValue({
      temperature_2m: 51.5,
      weather_code: 800,
    });
    render(<App />);
    await userEvent.type(screen.getByRole('textbox'), 'London');
    await userEvent.selectOptions(screen.getByRole('combobox'), 'imperial');

    await userEvent.click(screen.getByRole('button', { name: /search/iu }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
      expect(screen.getByText(/51.5°F/iu)).toBeInTheDocument();
    });
  });
  it('shows error message when city is not found', async () => {
    mockedGetCityCoords.mockRejectedValue(new Error('City: London not found'));
    render(<App />);
    await userEvent.type(screen.getByRole('textbox'), 'London');
    await userEvent.selectOptions(screen.getByRole('combobox'), 'imperial');
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));
    await waitFor(() => {
      expect(screen.getByText(/Error: City: London not found/iu)).toBeInTheDocument();
    });
  });
});
