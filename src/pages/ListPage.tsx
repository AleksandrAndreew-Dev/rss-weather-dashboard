import { Outlet } from 'react-router';

/**
 * Catalog page: renders the list and hosts the detail view beside it through
 * its own <Outlet /> (TASK.md, Feature 4). At "/" the Outlet renders nothing:
 * no item is selected on first load.
 */
export function ListPage() {
  return (
    <section>
      <h1>Characters</h1>
      <p>List placeholder — pagination and search arrive in the next steps.</p>
      <Outlet />
    </section>
  );
}
