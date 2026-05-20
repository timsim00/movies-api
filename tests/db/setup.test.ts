import fs from 'fs';
import os from 'os';
import path from 'path';
import Database from 'better-sqlite3';
import { ensureIndexes } from '../../src/db/setup';

describe('ensureIndexes', () => {
  let moviesPath: string;
  let ratingsPath: string;

  beforeEach(() => {
    const stamp = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    moviesPath = path.join(os.tmpdir(), `movies-${stamp}.db`);
    ratingsPath = path.join(os.tmpdir(), `ratings-${stamp}.db`);

    const movies = new Database(moviesPath);
    movies.exec(`
      CREATE TABLE movies (
        movieId INTEGER PRIMARY KEY,
        imdbId TEXT NOT NULL,
        releaseDate TEXT
      );
    `);
    movies.close();

    const ratings = new Database(ratingsPath);
    ratings.exec(`
      CREATE TABLE ratings (
        ratingId INTEGER PRIMARY KEY,
        movieId INTEGER NOT NULL,
        rating REAL NOT NULL
      );
    `);
    ratings.close();
  });

  afterEach(() => {
    for (const p of [moviesPath, ratingsPath]) {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  });

  function indexNames(dbPath: string): string[] {
    const db = new Database(dbPath, { readonly: true });
    const rows = db
      .prepare(
        `SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'`
      )
      .all() as Array<{ name: string }>;
    db.close();
    return rows.map((r) => r.name).sort();
  }

  test('creates the expected indexes on movies and ratings', () => {
    ensureIndexes(moviesPath, ratingsPath);
    expect(indexNames(moviesPath)).toEqual([
      'idx_movies_imdbId',
      'idx_movies_releaseDate',
    ]);
    expect(indexNames(ratingsPath)).toEqual(['idx_ratings_movieId']);
  });

  test('is idempotent — safe to run twice', () => {
    ensureIndexes(moviesPath, ratingsPath);
    expect(() => ensureIndexes(moviesPath, ratingsPath)).not.toThrow();
    expect(indexNames(moviesPath)).toEqual([
      'idx_movies_imdbId',
      'idx_movies_releaseDate',
    ]);
  });
});
