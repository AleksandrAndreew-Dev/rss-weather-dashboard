import { Outlet, redirect, useLoaderData } from 'react-router';
import type { LoaderFunctionArgs } from 'react-router';
import { getCharacters } from '../api/character';
import type { CharacterResponse } from '../api/character.types';
/**
 * Catalog page: renders the list and hosts the detail view beside it through
 * its own <Outlet /> (TASK.md, Feature 4). At "/" the Outlet renders nothing:
 * no item is selected on first load.
 */

export async function loaderCharacters({
  request,
}: LoaderFunctionArgs): Promise<CharacterResponse> {
  const url = new URL(request.url);
  const page = url.searchParams.get('page');
  const validPage = page !== null && !isNaN(Number(page)) && Number(page) >= 1;
  if (!validPage && url.pathname === '/') {
    throw redirect('/?page=1');
  }

  return await getCharacters(validPage ? Number(page) : 1, '');
}
export function ListPage() {
  const data = useLoaderData<typeof loaderCharacters>();

  return (
    <section>
      <h1>Characters</h1>
      <ul>
        {data.results.map((character) => (
          <li key={character.id}>
            <article>
              <h2>{character.name}</h2>
              <p>Status: {character.status}</p>
              <p>Species: {character.species}</p>
              <img src={character.image} alt="" />
            </article>
          </li>
        ))}
      </ul>
      <Outlet />
    </section>
  );
}
