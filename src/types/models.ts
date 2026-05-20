export interface MovieListRow {
  imdbId: string;
  title: string;
  genres: string | null;
  releaseDate: string | null;
  budget: number | null;
}

export interface MovieDetailRow {
  movieId: number;
  imdbId: string;
  title: string;
  overview: string | null;
  releaseDate: string | null;
  budget: number | null;
  runtime: number | null;
  genres: string | null;
  language: string | null;
  productionCompanies: string | null;
}

export interface GenreRef {
  id: number;
  name: string;
}

export interface ProductionCompanyRef {
  id: number;
  name: string;
}

export interface MovieListItem {
  imdbId: string;
  title: string;
  genres: GenreRef[];
  releaseDate: string | null;
  budget: string;
}

export interface MovieDetails {
  imdbId: string;
  title: string;
  description: string | null;
  releaseDate: string | null;
  budget: string;
  runtime: number | null;
  averageRating: number | null;
  genres: GenreRef[];
  originalLanguage: string | null;
  productionCompanies: ProductionCompanyRef[];
}

export interface PagedResult<T> {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  data: T[];
}
