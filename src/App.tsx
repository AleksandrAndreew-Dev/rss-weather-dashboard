import { RouterProvider } from 'react-router';
import { router } from './router';

/** Root component: renders the data-mode router (CHANGELOG decisions #1–#3). */
export function App() {
  return <RouterProvider router={router} />;
}
