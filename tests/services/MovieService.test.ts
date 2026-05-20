import type { Database as DatabaseType } from 'better-sqlite3';
import { MovieService, PAGE_SIZE } from '../../src/services/MovieService';
import { MovieRepository } from '../../src/repositories/MovieRepository';
import { RatingRepository } from '../../src/repositories/RatingRepository';
import { buildTestDb } from '../helpers/buildTestDbs';

describe('MovieService', () => {
  let db: DatabaseType;
  let service: MovieService;

  beforeAll(() => {
    db = buildTestDb();
    service = new MovieService({
      movieRepository: new MovieRepository(db),
      ratingRepository: new RatingRepository(db),
    });
  });

  afterAll(() => {
    db.close();
  });

  test('listMovies formats budget and parses genres', () => {
    const result = service.listMovies({ page: 1 });
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(PAGE_SIZE);
    expect(result.data[0]).toEqual({
      imdbId: 'tt0000001',
      title: 'Alpha',
      genres: [{ id: 18, name: 'Drama' }],
      releaseDate: '2000-01-01',
      budget: '$1,000,000',
    });
  });

  test('listMovies populates total and totalPages', () => {
    const result = service.listMovies({ page: 1 });
    expect(result.total).toBe(5);
    expect(result.totalPages).toBe(1);
  });

  test('listMovies returns empty data for an out-of-range page', () => {
    const result = service.listMovies({ page: 99 });
    expect(result.page).toBe(99);
    expect(result.data).toHaveLength(0);
    expect(result.total).toBe(5);
    expect(result.totalPages).toBe(1);
  });

  test('getMovieDetails includes average rating from attached ratings db', () => {
    const details = service.getMovieDetails('tt0000001');
    expect(details).toMatchObject({
      imdbId: 'tt0000001',
      title: 'Alpha',
      description: 'Alpha overview',
      budget: '$1,000,000',
      averageRating: 4.5,
      originalLanguage: 'en',
    });
    expect(details?.productionCompanies).toEqual([{ name: 'ACME', id: 1 }]);
  });

  test('getMovieDetails returns null when movie does not exist', () => {
    expect(service.getMovieDetails('tt9999999')).toBeNull();
  });

  describe('listMoviesByYear', () => {
    test('lists movies in the year, ascending chronological by default', () => {
      const result = service.listMoviesByYear({ year: 2000 });
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(PAGE_SIZE);
      expect(result.total).toBe(3);
      expect(result.totalPages).toBe(1);
      expect(result.data.map((d) => d.imdbId)).toEqual([
        'tt0000001',
        'tt0000003',
        'tt0000004',
      ]);
    });

    test('supports descending order', () => {
      const result = service.listMoviesByYear({ year: 2000, order: 'desc' });
      expect(result.data.map((d) => d.imdbId)).toEqual([
        'tt0000004',
        'tt0000003',
        'tt0000001',
      ]);
    });

    test('formats budget and parses genres the same as listMovies', () => {
      const result = service.listMoviesByYear({ year: 2000 });
      expect(result.data[0]).toEqual({
        imdbId: 'tt0000001',
        title: 'Alpha',
        genres: [{ id: 18, name: 'Drama' }],
        releaseDate: '2000-01-01',
        budget: '$1,000,000',
      });
    });

    test('returns empty data with total 0 + totalPages 0 for a year with no movies', () => {
      const result = service.listMoviesByYear({ year: 1850 });
      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
    });
  });

  describe('listMoviesByGenre', () => {
    test('lists movies that include the genre, paginated', () => {
      const result = service.listMoviesByGenre({ genre: 'Drama' });
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(PAGE_SIZE);
      expect(result.total).toBe(2);
      expect(result.totalPages).toBe(1);
      expect(result.data.map((d) => d.imdbId)).toEqual([
        'tt0000001',
        'tt0000004',
      ]);
    });

    test('formats budget and parses genres', () => {
      const result = service.listMoviesByGenre({ genre: 'Drama' });
      expect(result.data[0]).toEqual({
        imdbId: 'tt0000001',
        title: 'Alpha',
        genres: [{ id: 18, name: 'Drama' }],
        releaseDate: '2000-01-01',
        budget: '$1,000,000',
      });
    });

    test('matches movies with multiple genres', () => {
      const result = service.listMoviesByGenre({ genre: 'Thriller' });
      expect(result.total).toBe(1);
      expect(result.data[0].imdbId).toBe('tt0000005');
      expect(result.data[0].genres).toEqual([
        { id: 28, name: 'Action' },
        { id: 53, name: 'Thriller' },
      ]);
    });

    test('returns empty data with total 0 + totalPages 0 for unknown genre', () => {
      const result = service.listMoviesByGenre({ genre: 'Romance' });
      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
    });
  });
});
