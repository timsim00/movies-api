import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { MovieService } from '../services/MovieService';
import type {
  GenreParams,
  GenreQuery,
  ListMoviesQuery,
  MovieParams,
  YearParams,
  YearQuery,
} from '../schemas/movieSchemas';

export interface MovieController {
  listMovies: RequestHandler;
  listMoviesByYear: RequestHandler;
  listMoviesByGenre: RequestHandler;
  getMovie: RequestHandler;
}

export function createMovieController(movieService: MovieService): MovieController {
  return {
    listMovies(req: Request, res: Response, next: NextFunction) {
      try {
        const { page } = req.valid.query as ListMoviesQuery;
        res.json(movieService.listMovies({ page }));
      } catch (err) {
        next(err);
      }
    },

    listMoviesByYear(req: Request, res: Response, next: NextFunction) {
      try {
        const { year } = req.valid.params as YearParams;
        const { page, order } = req.valid.query as YearQuery;
        res.json(movieService.listMoviesByYear({ year, page, order }));
      } catch (err) {
        next(err);
      }
    },

    listMoviesByGenre(req: Request, res: Response, next: NextFunction) {
      try {
        const { genre } = req.valid.params as GenreParams;
        const { page } = req.valid.query as GenreQuery;
        res.json(movieService.listMoviesByGenre({ genre, page }));
      } catch (err) {
        next(err);
      }
    },

    getMovie(req: Request, res: Response, next: NextFunction) {
      try {
        const { imdbId } = req.valid.params as MovieParams;
        const movie = movieService.getMovieDetails(imdbId);
        if (!movie) {
          res.status(404).json({ error: 'Movie not found' });
          return;
        }
        res.json(movie);
      } catch (err) {
        next(err);
      }
    },
  };
}
