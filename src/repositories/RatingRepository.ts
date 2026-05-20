import { BaseRepository } from './BaseRepository';
import { RATINGS_SCHEMA } from '../db/connection';

export class RatingRepository extends BaseRepository {
  averageForMovie(movieId: number): number | null {
    const row = this.get<{ avg: number | null }>(
      `SELECT AVG(rating) AS avg FROM ${RATINGS_SCHEMA}.ratings WHERE movieId = ?`,
      [movieId]
    );
    return row && row.avg !== null ? row.avg : null;
  }
}
