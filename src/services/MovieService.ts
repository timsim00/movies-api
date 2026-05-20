import type { MovieRepository, SortOrder } from '../repositories/MovieRepository';
import type { RatingRepository } from '../repositories/RatingRepository';
import type {
  GenreRef,
  MovieDetails,
  MovieListItem,
  MovieListRow,
  PagedResult,
  ProductionCompanyRef,
} from '../types/models';

export const PAGE_SIZE = 50;

export function formatBudget(value: number | null | undefined): string {
  if (value === null || value === undefined) return '$0';
  return `$${Number(value).toLocaleString('en-US')}`;
}

function parseJsonField<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

function toListItem(row: MovieListRow): MovieListItem {
  return {
    imdbId: row.imdbId,
    title: row.title,
    genres: parseJsonField<GenreRef>(row.genres),
    releaseDate: row.releaseDate,
    budget: formatBudget(row.budget),
  };
}

function buildPage<T>(
  page: number,
  total: number,
  data: T[]
): PagedResult<T> {
  return {
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
    data,
  };
}

export interface MovieServiceDeps {
  movieRepository: MovieRepository;
  ratingRepository: RatingRepository;
}

export interface ListMoviesOptions {
  page?: number;
}

export interface ListMoviesByYearOptions {
  year: number;
  page?: number;
  order?: SortOrder;
}

export interface ListMoviesByGenreOptions {
  genre: string;
  page?: number;
}

export class MovieService {
  private readonly movieRepository: MovieRepository;
  private readonly ratingRepository: RatingRepository;

  constructor({ movieRepository, ratingRepository }: MovieServiceDeps) {
    this.movieRepository = movieRepository;
    this.ratingRepository = ratingRepository;
  }

  listMovies({ page = 1 }: ListMoviesOptions = {}): PagedResult<MovieListItem> {
    const offset = (page - 1) * PAGE_SIZE;
    const rows = this.movieRepository.findAll({ limit: PAGE_SIZE, offset });
    const total = this.movieRepository.count();
    return buildPage(page, total, rows.map(toListItem));
  }

  listMoviesByYear({
    year,
    page = 1,
    order = 'asc',
  }: ListMoviesByYearOptions): PagedResult<MovieListItem> {
    const offset = (page - 1) * PAGE_SIZE;
    const rows = this.movieRepository.findByYear({
      year,
      order,
      limit: PAGE_SIZE,
      offset,
    });
    const total = this.movieRepository.countByYear(year);
    return buildPage(page, total, rows.map(toListItem));
  }

  listMoviesByGenre({
    genre,
    page = 1,
  }: ListMoviesByGenreOptions): PagedResult<MovieListItem> {
    const offset = (page - 1) * PAGE_SIZE;
    const rows = this.movieRepository.findByGenre({
      genre,
      limit: PAGE_SIZE,
      offset,
    });
    const total = this.movieRepository.countByGenre(genre);
    return buildPage(page, total, rows.map(toListItem));
  }

  getMovieDetails(imdbId: string): MovieDetails | null {
    const movie = this.movieRepository.findByImdbId(imdbId);
    if (!movie) return null;
    const averageRating = this.ratingRepository.averageForMovie(movie.movieId);
    return {
      imdbId: movie.imdbId,
      title: movie.title,
      description: movie.overview,
      releaseDate: movie.releaseDate,
      budget: formatBudget(movie.budget),
      runtime: movie.runtime,
      averageRating,
      genres: parseJsonField<GenreRef>(movie.genres),
      originalLanguage: movie.language,
      productionCompanies: parseJsonField<ProductionCompanyRef>(movie.productionCompanies),
    };
  }
}
