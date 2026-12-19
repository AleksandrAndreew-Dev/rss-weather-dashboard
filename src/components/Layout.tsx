import { Link, Outlet } from 'react-router';

/** Root layout: shared navigation for every route (TASK.md, Feature 2). */
export function Layout() {
  return (
    <>
      <header>
        <nav>
          <Link to="/">Characters</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
