import config from './config';
import { createConnection } from './db/connection';
import { ensureIndexes } from './db/setup';
import { createApp } from './app';

ensureIndexes(config.db.moviesPath, config.db.ratingsPath);

const db = createConnection();
const app = createApp({ db });

const server = app.listen(config.port, () => {
  console.log(`Movie API listening on http://localhost:${config.port}`);
});

function shutdown(signal: string): void {
  console.log(`\nReceived ${signal}, shutting down...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
