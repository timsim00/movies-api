import Database, { type Database as DatabaseType, type Options } from 'better-sqlite3';
import config from '../config';

export const RATINGS_SCHEMA = 'ratings_db';

export function openDatabase(filePath: string, options: Options = {}): DatabaseType {
  const opts: Options = { readonly: true, fileMustExist: true, ...options };
  const db = new Database(filePath, opts);
  if (!opts.readonly) {
    db.pragma('journal_mode = WAL');
  }
  return db;
}

export function attachRatings(db: DatabaseType, ratingsPath: string): void {
  db.prepare(`ATTACH DATABASE ? AS ${RATINGS_SCHEMA}`).run(ratingsPath);
}

export function openMoviesDbWithRatings(
  moviesPath: string,
  ratingsPath: string
): DatabaseType {
  const db = openDatabase(moviesPath);
  attachRatings(db, ratingsPath);
  return db;
}

export function createConnection(): DatabaseType {
  return openMoviesDbWithRatings(config.db.moviesPath, config.db.ratingsPath);
}
