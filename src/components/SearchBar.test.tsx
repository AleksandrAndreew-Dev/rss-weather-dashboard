import SearchBar from './SearchBar';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { SearchBarProps } from '../types/types';

const BASE: SearchBarProps = {
  query: '',
  units: 'metric',
  onQueryChange: vi.fn(),
  onUnitsChange: vi.fn(),
  onSearch: vi.fn(),
  loading: false,
};
const setup = () => {
  const utils = render(<SearchBar {...BASE} />);
  return {
    ...utils,
    input: screen.getByRole<HTMLInputElement>('textbox'),
    onQueryChange: BASE.onQueryChange,
  };
};

describe('SearchBar', () => {
  it('renders without crashing', () => {
    const { input } = setup();
    expect(input).toBeInTheDocument();
  });

  it('handles callback with input value', () => {
    const { input, onQueryChange } = setup();
    fireEvent.change(input, { target: { value: 'New York' } });
    expect(onQueryChange).toHaveBeenCalledWith('New York');
  });

  it('renders with new input value', () => {
    const { input, rerender } = setup();
    fireEvent.change(input, { target: { value: 'New York' } });
    rerender(<SearchBar {...BASE} query="New York" />);
    expect(input.value).toBe('New York');
  });
});
