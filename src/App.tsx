import { Link, Outlet } from 'react-router';
export function App() {
  return (
    <>
      <h1>Mini-shop — start here</h1>
      <header>
        <nav>
          <Link to="/">Catalog</Link>
          <Link to="/cart">Cart</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
