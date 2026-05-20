import request from 'supertest';
import type { Database as DatabaseType } from 'better-sqlite3';
import type { Express } from 'express';
import { createApp } from '../../src/app';
import { buildTestDb } from '../helpers/buildTestDbs';

describe('movies routes', () => {
  let app: Express;
  let db: DatabaseType;

  beforeAll(() => {
    db = buildTestDb();
    app = createApp({ db });
  });

  afterAll(() => {
    db.close();
  });

  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /movies returns paginated list with total + totalPages', async () => {
    const res = await request(app).get('/movies');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      page: 1,
      pageSize: 50,
      total: 5,
      totalPages: 1,
    });
    expect(res.body.data).toHaveLength(5);
    expect(res.body.data[0].budget).toBe('$1,000,000');
  });

  test('GET /movies/:imdbId returns details', async () => {
    const res = await request(app).get('/movies/tt0000001');
    expect(res.status).toBe(200);
    expect(res.body.averageRating).toBe(4.5);
  });

  test('GET /movies/:imdbId returns 404 for unknown movie', async () => {
    const res = await request(app).get('/movies/tt9999999');
    expect(res.status).toBe(404);
  });

  test('GET /movies?page=abc returns 400 from validation', async () => {
    const res = await request(app).get('/movies?page=abc');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  test('GET /movies?page=0 returns 400 from validation', async () => {
    const res = await request(app).get('/movies?page=0');
    expect(res.status).toBe(400);
  });

  test('GET /movies/xyz returns 400 for invalid imdbId', async () => {
    const res = await request(app).get('/movies/xyz');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  describe('GET /movies/year/:year', () => {
    test('lists movies in the year ascending by default', async () => {
      const res = await request(app).get('/movies/year/2000');
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        page: 1,
        pageSize: 50,
        total: 3,
        totalPages: 1,
      });
      expect(res.body.data.map((d: { imdbId: string }) => d.imdbId)).toEqual([
        'tt0000001',
        'tt0000003',
        'tt0000004',
      ]);
      expect(res.body.data[0]).toEqual({
        imdbId: 'tt0000001',
        title: 'Alpha',
        genres: [{ id: 18, name: 'Drama' }],
        releaseDate: '2000-01-01',
        budget: '$1,000,000',
      });
    });

    test('lists movies descending when ?order=desc', async () => {
      const res = await request(app).get('/movies/year/2000?order=desc');
      expect(res.status).toBe(200);
      expect(res.body.data.map((d: { imdbId: string }) => d.imdbId)).toEqual([
        'tt0000004',
        'tt0000003',
        'tt0000001',
      ]);
    });

    test('returns empty data for years with no movies', async () => {
      const res = await request(app).get('/movies/year/1850');
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.total).toBe(0);
      expect(res.body.totalPages).toBe(0);
    });

    test('returns 400 for non-numeric year', async () => {
      const res = await request(app).get('/movies/year/abc');
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation failed');
    });

    test('returns 400 for year outside the supported range', async () => {
      const res = await request(app).get('/movies/year/3000');
      expect(res.status).toBe(400);
    });

    test('returns 400 for invalid order value', async () => {
      const res = await request(app).get('/movies/year/2000?order=sideways');
      expect(res.status).toBe(400);
      expect(res.body.details.fieldErrors.order).toBeDefined();
    });

    test('returns 400 for invalid page value', async () => {
      const res = await request(app).get('/movies/year/2000?page=-1');
      expect(res.status).toBe(400);
    });
  });

  describe('GET /movies/genre/:genre', () => {
    test('lists movies that include the genre', async () => {
      const res = await request(app).get('/movies/genre/Drama');
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        page: 1,
        pageSize: 50,
        total: 2,
        totalPages: 1,
      });
      expect(res.body.data.map((d: { imdbId: string }) => d.imdbId)).toEqual([
        'tt0000001',
        'tt0000004',
      ]);
      expect(res.body.data[0]).toEqual({
        imdbId: 'tt0000001',
        title: 'Alpha',
        genres: [{ id: 18, name: 'Drama' }],
        releaseDate: '2000-01-01',
        budget: '$1,000,000',
      });
    });

    test('matches case-insensitively', async () => {
      const res = await request(app).get('/movies/genre/drama');
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(2);
    });

    test('matches movies with multiple genres', async () => {
      const res = await request(app).get('/movies/genre/Thriller');
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
      expect(res.body.data[0].imdbId).toBe('tt0000005');
    });

    test('returns empty for unknown genre', async () => {
      const res = await request(app).get('/movies/genre/Romance');
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.total).toBe(0);
      expect(res.body.totalPages).toBe(0);
    });

    test('returns 400 for whitespace-only genre', async () => {
      const res = await request(app).get('/movies/genre/%20');
      expect(res.status).toBe(400);
    });

    test('returns 400 for invalid page value', async () => {
      const res = await request(app).get('/movies/genre/Drama?page=-1');
      expect(res.status).toBe(400);
    });
  });
});
