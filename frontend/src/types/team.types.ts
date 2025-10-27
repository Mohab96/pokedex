import type { Pokemon } from './pokemon.types';

export interface Team {
  id: number;
  name: string;
  pokemons: number[];
}

export interface CreateTeamDto {
  name: string;
}

export interface SetTeamPokemonsDto {
  pokemons: number[];
}

export interface TeamWithPokemons {
  id: number;
  name: string;
  pokemons: Pokemon[];
}
