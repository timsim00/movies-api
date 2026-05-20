import { BaseRepository } from './BaseRepository';
import type { MovieDetailRow, MovieListRow } from '../types/models';

const LIST_COLUMNS = 'imdbId, title, genres, releaseDate, budget';

export type SortOrder = 'asc' | 'desc';

export interface FindAllOptions {
  limit?: number;
  offset?: number;
}

export interface FindByYearOptions {
  year: number;
  order?: SortOrder;
  limit?: number;
  offset?: number;
}

export interface FindByGenreOptions {
  genre: string;
  limit?: number;
  offset?: number;
}

function yearRange(year: number): { start: string; end: string } {
  return { start: `${year}-01-01`, end: `${year + 1}-01-01` };
}

const GENRE_PREDICATE = `
  json_valid(genres) AND EXISTS (
    SELECT 1 FROM json_each(movies.genres) g
    WHERE LOWER(json_extract(g.value, '$.name')) = ?
  )
`;

export class MovieRepository extends BaseRepository {
  findAll({ limit = 50, offset = 0 }: FindAllOptions = {}): MovieListRow[] {
    return this.all<MovieListRow>(
      `SELECT ${LIST_COLUMNS} FROM movies ORDER BY movieId LIMIT ? OFFSET ?`,
      [limit, offset]
    );
  }

  findByImdbId(imdbId: string): MovieDetailRow | undefined {
    return this.get<MovieDetailRow>(
      `SELECT movieId, imdbId, title, overview, releaseDate, budget, runtime,
              genres, language, productionCompanies
       FROM movies WHERE imdbId = ?`,
      [imdbId]
    );
  }

  findByYear({
    year,
    order = 'asc',
    limit = 50,
    offset = 0,
  }: FindByYearOptions): MovieListRow[] {
    const { start, end } = yearRange(year);
    const direction = order === 'desc' ? 'DESC' : 'ASC';
    return this.all<MovieListRow>(
      `SELECT ${LIST_COLUMNS}
       FROM movies
       WHERE releaseDate >= ? AND releaseDate < ?
       ORDER BY releaseDate ${direction}, movieId ${direction}
       LIMIT ? OFFSET ?`,
      [start, end, limit, offset]
    );
  }

  countByYear(year: number): number {
    const { start, end } = yearRange(year);
    const row = this.get<{ c: number }>(
      'SELECT COUNT(*) AS c FROM movies WHERE releaseDate >= ? AND releaseDate < ?',
      [start, end]
    );
    return row ? row.c : 0;
  }

  findByGenre({
    genre,
    limit = 50,
    offset = 0,
  }: FindByGenreOptions): MovieListRow[] {
    return this.all<MovieListRow>(
      `SELECT ${LIST_COLUMNS}
       FROM movies
       WHERE ${GENRE_PREDICATE}
       ORDER BY movieId
       LIMIT ? OFFSET ?`,
      [genre.toLowerCase(), limit, offset]
    );
  }

  countByGenre(genre: string): number {
    const row = this.get<{ c: number }>(
      `SELECT COUNT(*) AS c FROM movies WHERE ${GENRE_PREDICATE}`,
      [genre.toLowerCase()]
    );
    return row ? row.c : 0;
  }

  count(): number {
    const row = this.get<{ c: number }>('SELECT COUNT(*) AS c FROM movies');
    return row ? row.c : 0;
  }
}
