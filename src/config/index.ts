import 'dotenv/config';
import path from 'path';

const root = path.resolve(__dirname, '..', '..');

export interface AppConfig {
  env: string;
  port: number;
  db: {
    moviesPath: string;
    ratingsPath: string;
  };
}

const config: AppConfig = {
  env: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 3000,
  db: {
    moviesPath: process.env.MOVIES_DB_PATH
      ? path.resolve(root, process.env.MOVIES_DB_PATH)
      : path.join(root, 'db', 'movies.db'),
    ratingsPath: process.env.RATINGS_DB_PATH
      ? path.resolve(root, process.env.RATINGS_DB_PATH)
      : path.join(root, 'db', 'ratings.db'),
  },
};

export default config;
