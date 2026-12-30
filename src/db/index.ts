import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'chat.db');

const globalForDb = globalThis as unknown as {
  __paperBoyfriendSqlite?: Database.Database;
};

function getSqlite(): Database.Database {
  if (!globalForDb.__paperBoyfriendSqlite) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const sqlite = new Database(DB_PATH);
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
    globalForDb.__paperBoyfriendSqlite = sqlite;
  }
  return globalForDb.__paperBoyfriendSqlite;
}

export const db = drizzle(getSqlite(), { schema });
