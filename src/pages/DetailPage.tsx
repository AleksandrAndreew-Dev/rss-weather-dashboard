import { useParams } from 'react-router';

/** Detail placeholder; the id comes from the path param (CHANGELOG: URL schema). */
export function DetailPage() {
  const { id } = useParams();
  return (
    <section>
      <h2>Detail</h2>
      <p>Detail placeholder — character id: {id ?? 'unknown'}</p>
    </section>
  );
}
