import { Link, Outlet, useNavigation } from 'react-router';

/** Root layout: shared navigation for every route (TASK.md, Feature 2). */
export function Layout() {
  const { state } = useNavigation();
  return (
    <>
      <header>
        <nav>
          <Link to="/">Characters</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        {state === 'loading' && <output>Loading...</output>}
        <Outlet />
      </main>
    </>
  );
}
