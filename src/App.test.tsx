import { screen } from '@testing-library/react';
import { App } from './App';
import { MemoryRouter } from 'react-router';
import { renderWithProviders } from './test/utils/test-utils';

describe('App', () => {
  it('renders the starting heading', () => {
    renderWithProviders(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
