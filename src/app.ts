import express, { type Express } from 'express';
import type { Database as DatabaseType } from 'better-sqlite3';

import { MovieRepository } from './repositories/MovieRepository';
import { RatingRepository } from './repositories/RatingRepository';
import { MovieService } from './services/MovieService';
import { createMovieController } from './controllers/movieController';
import { createMoviesRouter } from './routes/movies';
import { errorHandler } from './middleware/errorHandler';

export interface AppDeps {
  db: DatabaseType;
}

export function createApp({ db }: AppDeps): Express {
  const movieRepository = new MovieRepository(db);
  const ratingRepository = new RatingRepository(db);
  const movieService = new MovieService({ movieRepository, ratingRepository });
  const movieController = createMovieController(movieService);

  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/movies', createMoviesRouter(movieController));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use(errorHandler);

  return app;
}
