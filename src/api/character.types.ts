type CharacterStatus = 'Alive' | 'Dead' | 'unknown';
export type Info = {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
};

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: string;
  origin: {
    name: string;
    url: string;
  };
  location: {
    name: string;
    url: string;
  };
  image: string;
  episode: string[];
  url: string;
  created: string;
}
export interface CharacterResponse {
  info: Info;
  results: Character[];
}
