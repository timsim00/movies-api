import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
});

export const sortOrderSchema = z.enum(['asc', 'desc']);

export const listMoviesQuerySchema = paginationSchema;
export type ListMoviesQuery = z.infer<typeof listMoviesQuerySchema>;

export const movieParamsSchema = z.object({
  imdbId: z.string().regex(/^tt\d{6,10}$/, 'imdbId must match /^tt\\d{6,10}$/'),
});
export type MovieParams = z.infer<typeof movieParamsSchema>;

export const yearParamsSchema = z.object({
  year: z.coerce.number().int().min(1800).max(2100),
});
export type YearParams = z.infer<typeof yearParamsSchema>;

export const yearQuerySchema = paginationSchema.extend({
  order: sortOrderSchema.default('asc'),
});
export type YearQuery = z.infer<typeof yearQuerySchema>;

export const genreParamsSchema = z.object({
  genre: z.string().trim().min(1).max(50),
});
export type GenreParams = z.infer<typeof genreParamsSchema>;

export const genreQuerySchema = paginationSchema;
export type GenreQuery = z.infer<typeof genreQuerySchema>;
