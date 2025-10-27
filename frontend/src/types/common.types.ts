import type { SortOption } from './api.types';

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface FilterOptions {
  types?: string[];
  search?: string;
  sort?: SortOption;
}

export type ViewMode = 'grid' | 'list';

export interface PokemonRouteParams {
  id: string;
}

export interface TeamRouteParams {
  id: string;
}