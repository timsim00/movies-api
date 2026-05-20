import type { Database as DatabaseType } from 'better-sqlite3';

export type SqlParam = string | number | bigint | Buffer | null;

export abstract class BaseRepository {
  protected readonly db: DatabaseType;

  constructor(db: DatabaseType) {
    if (!db) {
      throw new Error('BaseRepository requires a database connection');
    }
    this.db = db;
  }

  protected all<T>(sql: string, params: SqlParam[] = []): T[] {
    return this.db.prepare(sql).all(...params) as T[];
  }

  protected get<T>(sql: string, params: SqlParam[] = []): T | undefined {
    return this.db.prepare(sql).get(...params) as T | undefined;
  }
}
