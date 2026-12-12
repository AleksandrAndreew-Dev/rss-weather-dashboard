import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /RSS Weather Dashboard/iu })).toBeInTheDocument();
  });
});
