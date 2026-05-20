import type { Database as DatabaseType } from 'better-sqlite3';
import { RATINGS_SCHEMA } from '../../src/db/connection';
import { buildTestDb } from '../helpers/buildTestDbs';

describe('attached ratings schema', () => {
  let db: DatabaseType;

  beforeAll(() => {
    db = buildTestDb();
  });

  afterAll(() => {
    db.close();
  });

  test('exposes both schemas on a single connection', () => {
    const movies = db.prepare('SELECT COUNT(*) AS c FROM movies').get() as { c: number };
    const ratings = db
      .prepare(`SELECT COUNT(*) AS c FROM ${RATINGS_SCHEMA}.ratings`)
      .get() as { c: number };
    expect(movies.c).toBe(5);
    expect(ratings.c).toBe(3);
  });

  test('supports a cross-schema join for movie + average rating', () => {
    const row = db
      .prepare(
        `SELECT m.imdbId, AVG(r.rating) AS avg
         FROM movies m
         LEFT JOIN ${RATINGS_SCHEMA}.ratings r ON r.movieId = m.movieId
         WHERE m.imdbId = ?
         GROUP BY m.movieId`
      )
      .get('tt0000001') as { imdbId: string; avg: number };
    expect(row).toEqual({ imdbId: 'tt0000001', avg: 4.5 });
  });

  test('reports lowercased pragma database_list with attached ratings_db', () => {
    const dbs = db.pragma('database_list') as Array<{ name: string }>;
    const names = dbs.map((d) => d.name);
    expect(names).toContain('main');
    expect(names).toContain(RATINGS_SCHEMA);
  });
});
