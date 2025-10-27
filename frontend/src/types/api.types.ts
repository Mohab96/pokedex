export interface PaginatedResponse<T> {
  data: T[];
  metadata: PaginationMetadata;
}

export interface PaginationMetadata {
  next: string | null;
  previous: string | null;
  total: number;
  pages: number;
  page: number;
}

export interface ApiError {
  message: string;
  error: string;
  statusCode: number;
}

export type SortOption = 'name-asc' | 'name-desc' | 'id-asc' | 'id-desc';

export interface SearchParams {
  query: string;
  limit?: number;
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
  sort?: SortOption;
}
