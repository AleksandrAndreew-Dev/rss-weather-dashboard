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
      {
        preloadedState: {
          cart: {
            cartItems: [
              {
                id: 1,
                title: 'Product 1',
                price: 10,
                quantity: 1,
                image: 'image1',
              },
              { id: 2, title: 'Product 2', price: 20, quantity: 2, image: 'image2' },
            ],
            isCartOpen: false,
          },
        },
      },
    );

    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    const cart = screen.getByRole('link', { name: /cart/iu });
    expect(cart).toBeInTheDocument();
    expect(cart).toHaveTextContent('In Cart: 2');
    expect(cart).toHaveTextContent('Total: 50');
  });
});
