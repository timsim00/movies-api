import { openDatabase } from './connection';

const MOVIES_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_movies_imdbId ON movies(imdbId)',
  'CREATE INDEX IF NOT EXISTS idx_movies_releaseDate ON movies(releaseDate)',
];

const RATINGS_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_ratings_movieId ON ratings(movieId)',
];

export function ensureIndexes(moviesPath: string, ratingsPath: string): void {
  const movies = openDatabase(moviesPath, { readonly: false });
  try {
    movies.exec(MOVIES_INDEXES.join(';\n'));
  } finally {
    movies.close();
  }

  const ratings = openDatabase(ratingsPath, { readonly: false });
  try {
    ratings.exec(RATINGS_INDEXES.join(';\n'));
  } finally {
    ratings.close();
  }
}
