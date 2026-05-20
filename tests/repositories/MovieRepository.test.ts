import type { Database as DatabaseType } from 'better-sqlite3';
import { MovieRepository } from '../../src/repositories/MovieRepository';
import { buildTestDb } from '../helpers/buildTestDbs';

describe('MovieRepository', () => {
  let db: DatabaseType;
  let repo: MovieRepository;

  beforeAll(() => {
    db = buildTestDb();
    repo = new MovieRepository(db);
  });

  afterAll(() => {
    db.close();
  });

  test('findAll returns paginated list columns', () => {
    const rows = repo.findAll({ limit: 50, offset: 0 });
    expect(rows).toHaveLength(5);
    expect(rows[0]).toEqual({
      imdbId: 'tt0000001',
      title: 'Alpha',
      genres: '[{"id":18,"name":"Drama"}]',
      releaseDate: '2000-01-01',
      budget: 1000000,
    });
  });

  test('findAll honors limit and offset', () => {
    const rows = repo.findAll({ limit: 1, offset: 1 });
    expect(rows).toHaveLength(1);
    expect(rows[0].imdbId).toBe('tt0000002');
  });

  test('findByImdbId returns full row or undefined', () => {
    const found = repo.findByImdbId('tt0000001');
    expect(found).toMatchObject({ movieId: 1, title: 'Alpha', language: 'en' });
    expect(repo.findByImdbId('tt9999999')).toBeUndefined();
  });

  test('count returns total movies', () => {
    expect(repo.count()).toBe(5);
  });

  describe('findByYear', () => {
    test('returns movies released in the year, ascending by releaseDate', () => {
      const rows = repo.findByYear({ year: 2000, order: 'asc', limit: 50, offset: 0 });
      expect(rows.map((r) => r.imdbId)).toEqual([
        'tt0000001',
        'tt0000003',
        'tt0000004',
      ]);
    });

    test('returns movies in the year, descending when requested', () => {
      const rows = repo.findByYear({ year: 2000, order: 'desc', limit: 50, offset: 0 });
      expect(rows.map((r) => r.imdbId)).toEqual([
        'tt0000004',
        'tt0000003',
        'tt0000001',
      ]);
    });

    test('honors limit and offset within a year', () => {
      const rows = repo.findByYear({ year: 2000, order: 'asc', limit: 1, offset: 1 });
      expect(rows).toHaveLength(1);
      expect(rows[0].imdbId).toBe('tt0000003');
    });

    test('returns empty for a year with no movies', () => {
      expect(
        repo.findByYear({ year: 1850, order: 'asc', limit: 50, offset: 0 })
      ).toEqual([]);
    });
  });

  describe('countByYear', () => {
    test('counts movies in the year', () => {
      expect(repo.countByYear(2000)).toBe(3);
      expect(repo.countByYear(1999)).toBe(1);
      expect(repo.countByYear(2001)).toBe(1);
    });

    test('returns 0 for years with no movies', () => {
      expect(repo.countByYear(1850)).toBe(0);
    });
  });

  describe('findByGenre', () => {
    test('returns movies whose genres array contains the name', () => {
      const drama = repo.findByGenre({ genre: 'Drama', limit: 50, offset: 0 });
      expect(drama.map((r) => r.imdbId)).toEqual(['tt0000001', 'tt0000004']);
    });

    test('matches case-insensitively', () => {
      const drama = repo.findByGenre({ genre: 'drama', limit: 50, offset: 0 });
      expect(drama.map((r) => r.imdbId)).toEqual(['tt0000001', 'tt0000004']);
    });

    test('matches a movie when the genre is one of many', () => {
      const thriller = repo.findByGenre({
        genre: 'Thriller',
        limit: 50,
        offset: 0,
      });
      expect(thriller.map((r) => r.imdbId)).toEqual(['tt0000005']);
    });

    test('returns empty for an unknown genre', () => {
      expect(
        repo.findByGenre({ genre: 'Romance', limit: 50, offset: 0 })
      ).toEqual([]);
    });

    test('honors limit and offset', () => {
      const drama = repo.findByGenre({ genre: 'Drama', limit: 1, offset: 1 });
      expect(drama.map((r) => r.imdbId)).toEqual(['tt0000004']);
    });
  });

  describe('countByGenre', () => {
    test('counts movies that include the genre', () => {
      expect(repo.countByGenre('Drama')).toBe(2);
      expect(repo.countByGenre('Action')).toBe(2);
      expect(repo.countByGenre('Comedy')).toBe(1);
      expect(repo.countByGenre('Thriller')).toBe(1);
    });

    test('is case-insensitive', () => {
      expect(repo.countByGenre('DRAMA')).toBe(2);
    });

    test('returns 0 for unknown genre', () => {
      expect(repo.countByGenre('Romance')).toBe(0);
    });
  });
});
