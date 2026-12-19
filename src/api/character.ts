import type { CharacterResponse, Character } from './character.types';
import { ApiError } from './errors.ts';

function isCharacter(x: unknown): x is Character {
  return (
    typeof x === 'object' &&
    x !== null &&
    'id' in x &&
    'name' in x &&
    'status' in x &&
    'species' in x &&
    'type' in x &&
    'image' in x &&
    typeof x.id === 'number' &&
    typeof x.name === 'string' &&
    typeof x.status === 'string' &&
    typeof x.species === 'string' &&
    typeof x.type === 'string' &&
    typeof x.image === 'string'
  );
}
function isCharacterResponse(x: unknown): x is CharacterResponse {
  return (
    typeof x === 'object' &&
    x !== null &&
    'info' in x &&
    x.info !== null &&
    x.info !== undefined &&
    typeof x.info === 'object' &&
    'pages' in x.info &&
    typeof x.info.pages === 'number' &&
    'results' in x &&
    Array.isArray(x.results) &&
    x.results.every((result) => {
      return (
        typeof result === 'object' &&
        result !== null &&
        isCharacter(result) &&
        typeof result.gender === 'string' &&
        typeof result.origin === 'object' &&
        result.origin !== null &&
        typeof result.origin.name === 'string' &&
        typeof result.origin.url === 'string' &&
        typeof result.location === 'object'
      );
    })
  );
}
export async function getCharacters(page: number, name: string): Promise<CharacterResponse> {
  try {
    if (page < 1) {
      throw new Error('Invalid parameters');
    }
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('name', name);
    const response = await fetch(`https://rickandmortyapi.com/api/character?${params.toString()}`);
    if (!response.ok) {
      throw new ApiError(`Network failed: ${response.status}`, response.status);
    }
    const results = await response.json();
    if (!isCharacterResponse(results)) {
      throw new Error('Invalid response');
    }
    return results;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new Error(`Error: ${error}`, { cause: error });
  }
}

// The route param :id comes as a string from the URL,
// so we need to convert it to a number before making the request.
export async function getCharacter(id: number): Promise<Character> {
  try {
    if (id < 1) {
      throw new Error('Invalid parameters');
    }
    const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`);
    if (!response.ok) {
      throw new ApiError(`Network failed: ${response.status}`, response.status);
    }
    const character = await response.json();
    if (!isCharacter(character)) {
      throw new Error('Invalid response');
    }
    return character;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new Error(`Error: ${error}`, { cause: error });
  }
}
