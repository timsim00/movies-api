import Database, { type Database as DatabaseType } from 'better-sqlite3';
import { RATINGS_SCHEMA } from '../../src/db/connection';

export function buildTestDb(): DatabaseType {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE movies (
      movieId INTEGER PRIMARY KEY,
      imdbId TEXT NOT NULL,
      title TEXT NOT NULL,
      overview TEXT,
      productionCompanies TEXT,
      releaseDate TEXT,
      budget INTEGER,
      revenue INTEGER,
      runtime REAL,
      language TEXT,
      genres TEXT,
      status TEXT
    );
  `);

  db.prepare(`ATTACH DATABASE ':memory:' AS ${RATINGS_SCHEMA}`).run();
  db.exec(`
    CREATE TABLE ${RATINGS_SCHEMA}.ratings (
      ratingId INTEGER PRIMARY KEY,
      userId INTEGER NOT NULL,
      movieId INTEGER NOT NULL,
      rating REAL NOT NULL,
      timestamp INTEGER NOT NULL
    );
  `);

  const insertMovie = db.prepare(`
    INSERT INTO movies
      (movieId, imdbId, title, overview, productionCompanies, releaseDate, budget, runtime, language, genres, status)
    VALUES (@movieId, @imdbId, @title, @overview, @productionCompanies, @releaseDate, @budget, @runtime, @language, @genres, @status)
  `);
  const movieRows = [
    {
      movieId: 1,
      imdbId: 'tt0000001',
      title: 'Alpha',
      overview: 'Alpha overview',
      productionCompanies: '[{"name":"ACME","id":1}]',
      releaseDate: '2000-01-01',
      budget: 1000000,
      runtime: 90.0,
      language: 'en',
      genres: '[{"id":18,"name":"Drama"}]',
      status: 'Released',
    },
    {
      movieId: 2,
      imdbId: 'tt0000002',
      title: 'Bravo',
      overview: 'Bravo overview',
      productionCompanies: '[]',
      releaseDate: '2001-06-15',
      budget: 0,
      runtime: 120.0,
      language: 'en',
      genres: '[{"id":28,"name":"Action"}]',
      status: 'Released',
    },
    {
      movieId: 3,
      imdbId: 'tt0000003',
      title: 'Charlie',
      overview: 'Charlie overview',
      productionCompanies: '[]',
      releaseDate: '2000-06-15',
      budget: 500000,
      runtime: 100.0,
      language: 'en',
      genres: '[{"id":35,"name":"Comedy"}]',
      status: 'Released',
    },
    {
      movieId: 4,
      imdbId: 'tt0000004',
      title: 'Delta',
      overview: 'Delta overview',
      productionCompanies: '[]',
      releaseDate: '2000-12-31',
      budget: 2000000,
      runtime: 110.0,
      language: 'en',
      genres: '[{"id":18,"name":"Drama"}]',
      status: 'Released',
    },
    {
      movieId: 5,
      imdbId: 'tt0000005',
      title: 'Echo',
      overview: 'Echo overview',
      productionCompanies: '[]',
      releaseDate: '1999-12-31',
      budget: 750000,
      runtime: 95.0,
      language: 'en',
      genres: '[{"id":28,"name":"Action"},{"id":53,"name":"Thriller"}]',
      status: 'Released',
    },
  ];
  movieRows.forEach((row) => insertMovie.run(row));

  const insertRating = db.prepare(
    `INSERT INTO ${RATINGS_SCHEMA}.ratings (ratingId, userId, movieId, rating, timestamp)
     VALUES (?, ?, ?, ?, ?)`
  );
  insertRating.run(1, 100, 1, 4.0, 1000);
  insertRating.run(2, 101, 1, 5.0, 1001);
  insertRating.run(3, 102, 2, 3.0, 1002);

  return db;
}
