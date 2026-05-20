import type { RequestHandler } from 'express';
import { ZodError, type ZodSchema } from 'zod';

declare module 'express-serve-static-core' {
  interface Request {
    valid: {
      query: unknown;
      params: unknown;
      body: unknown;
    };
  }
}

export interface ValidationSchemas {
  query?: ZodSchema;
  params?: ZodSchema;
  body?: ZodSchema;
}

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, res, next) => {
    if (!req.valid) {
      req.valid = { query: {}, params: {}, body: {} };
    }
    try {
      if (schemas.query) req.valid.query = schemas.query.parse(req.query);
      if (schemas.params) req.valid.params = schemas.params.parse(req.params);
      if (schemas.body) req.valid.body = schemas.body.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(400).json({
          error: 'Validation failed',
          details: err.flatten(),
        });
        return;
      }
      next(err);
    }
  };
}
