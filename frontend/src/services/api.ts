import axios from 'axios';
import type { AxiosResponse } from 'axios';
import type {
  Pokemon,
  PokemonDetails,
  Team,
  CreateTeamDto,
  SetTeamPokemonsDto,
  PaginatedResponse,
  PaginationParams,
  SearchParams,
} from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.data);
    } else if (error.request) {
      console.error('Network Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export const pokemonApi = {
  getAll: (sort?: string): Promise<AxiosResponse<Pokemon[]>> => {
    return api.get('/v1/pokemons', { params: { sort } });
  },

  getById: (id: number): Promise<AxiosResponse<PokemonDetails>> => {
    return api.get(`/v1/pokemons/${id}`);
  },

  getPaginated: (
    params: PaginationParams
  ): Promise<AxiosResponse<PaginatedResponse<Pokemon>>> => {
    return api.get('/v2/pokemons', { params });
  },

  search: (
    query: string,
    limit?: number
  ): Promise<AxiosResponse<Pokemon[]>> => {
    return api.get('/v1/search', { params: { query, limit } });
  },
};

export const teamsApi = {
  getAll: (): Promise<AxiosResponse<Team[]>> => {
    return api.get('/v1/teams');
  },

  getById: (id: number): Promise<AxiosResponse<Team>> => {
    return api.get(`/v1/teams/${id}`);
  },

  create: (data: CreateTeamDto): Promise<AxiosResponse<Team>> => {
    return api.post('/v1/teams', data);
  },

  setPokemons: (
    id: number,
    data: SetTeamPokemonsDto
  ): Promise<AxiosResponse<Team>> => {
    return api.post(`/v1/teams/${id}`, data);
  },
};
