import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validate } from '../../src/middleware/validate';

function buildApp() {
  const app = express();
  app.use(express.json());

  app.get(
    '/things',
    validate({
      query: z.object({
        page: z.coerce.number().int().positive().default(1),
      }),
    }),
    (req, res) => {
      res.json({ query: req.valid.query });
    }
  );

  app.post(
    '/things',
    validate({
      body: z.object({
        name: z.string().min(1),
        count: z.number().int().nonnegative(),
      }),
    }),
    (req, res) => {
      res.json({ body: req.valid.body });
    }
  );

  return app;
}

describe('validate middleware', () => {
  const app = buildApp();

  test('coerces and forwards valid query params to req.valid.query', async () => {
    const res = await request(app).get('/things?page=3');
    expect(res.status).toBe(200);
    expect(res.body.query).toEqual({ page: 3 });
  });

  test('applies defaults when params are missing', async () => {
    const res = await request(app).get('/things');
    expect(res.status).toBe(200);
    expect(res.body.query).toEqual({ page: 1 });
  });

  test('rejects non-numeric query value with 400 + details', async () => {
    const res = await request(app).get('/things?page=abc');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details.fieldErrors.page).toBeDefined();
  });

  test('rejects out-of-range query value with 400', async () => {
    const res = await request(app).get('/things?page=-5');
    expect(res.status).toBe(400);
  });

  test('rejects invalid body with 400 and accepts valid body', async () => {
    const bad = await request(app).post('/things').send({ name: '', count: -1 });
    expect(bad.status).toBe(400);
    expect(bad.body.details.fieldErrors.name).toBeDefined();
    expect(bad.body.details.fieldErrors.count).toBeDefined();

    const good = await request(app)
      .post('/things')
      .send({ name: 'thing', count: 2 });
    expect(good.status).toBe(200);
    expect(good.body.body).toEqual({ name: 'thing', count: 2 });
  });
});
