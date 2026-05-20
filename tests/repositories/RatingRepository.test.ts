import type { Database as DatabaseType } from 'better-sqlite3';
import { RatingRepository } from '../../src/repositories/RatingRepository';
import { buildTestDb } from '../helpers/buildTestDbs';

describe('RatingRepository', () => {
  let db: DatabaseType;
  let repo: RatingRepository;

  beforeAll(() => {
    db = buildTestDb();
    repo = new RatingRepository(db);
  });

  afterAll(() => {
    db.close();
  });

  test('averageForMovie averages ratings via the attached schema', () => {
    expect(repo.averageForMovie(1)).toBe(4.5);
    expect(repo.averageForMovie(2)).toBe(3.0);
  });

  test('averageForMovie returns null when there are no ratings', () => {
    expect(repo.averageForMovie(999)).toBeNull();
  });
});
