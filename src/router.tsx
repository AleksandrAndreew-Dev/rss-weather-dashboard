import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { ListPage } from './pages/ListPage';
import { DetailPage } from './pages/DetailPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { loaderCharacters } from './pages/ListPage';
/**
 * Data-mode router (CHANGELOG: "Data mode over declarative mode").
 * URL schema (CHANGELOG: "URL schema"):
 *   /                -> list (search state lives in query params)
 *   /character/:id   -> detail, rendered beside the list via ListPage's Outlet
 *   /about           -> about page
 *   *                -> 404 page
 */
export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      children: [
        {
          // Pathless layout route: the list stays mounted and hosts the detail
          // beside it through its own <Outlet />. The index child makes the
          // layout route match at "/" (a route without an element renders
          // nothing itself), so the list is visible on first load.
          element: <ListPage />,
          loader: loaderCharacters,
          children: [{ index: true }, { path: 'character/:id', element: <DetailPage /> }],
        },
        { path: 'about', element: <AboutPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: '/rss-weather-dashboard/' },
);
