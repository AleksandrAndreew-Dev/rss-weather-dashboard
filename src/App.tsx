import { Link, Outlet } from 'react-router';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
export function App() {
  const cartItems = useSelector((state: RootState) => state.cart.cartItems);
  const totalItems = cartItems.length;
  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <>
      <h1>Mini-shop — start here</h1>
      <header>
        <nav>
          <Link to="/">Catalog</Link>
          <Link to="/cart">
            Cart | In Cart: {totalItems} Total: {totalPrice}
          </Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
