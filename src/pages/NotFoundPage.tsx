import { Link } from 'react-router';

/** 404 placeholder (TASK.md, Feature 7): clear message + a link back to the app. */
export function NotFoundPage() {
  return (
    <section>
      <h1>404 — page not found</h1>
      <p>
        This route does not exist. Go back to the <Link to="/">character list</Link>.
      </p>
    </section>
  );
}
