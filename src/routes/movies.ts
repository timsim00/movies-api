import { Router } from 'express';
import type { MovieController } from '../controllers/movieController';
import { validate } from '../middleware/validate';
import {
  genreParamsSchema,
  genreQuerySchema,
  listMoviesQuerySchema,
  movieParamsSchema,
  yearParamsSchema,
  yearQuerySchema,
} from '../schemas/movieSchemas';

export function createMoviesRouter(movieController: MovieController): Router {
  const router = Router();
  router.get(
    '/',
    validate({ query: listMoviesQuerySchema }),
    movieController.listMovies
  );
  router.get(
    '/year/:year',
    validate({ params: yearParamsSchema, query: yearQuerySchema }),
    movieController.listMoviesByYear
  );
  router.get(
    '/genre/:genre',
    validate({ params: genreParamsSchema, query: genreQuerySchema }),
    movieController.listMoviesByGenre
  );
  router.get(
    '/:imdbId',
    validate({ params: movieParamsSchema }),
    movieController.getMovie
  );
  return router;
}
